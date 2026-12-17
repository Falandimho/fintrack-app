package com.fintrack.fintrack.config;

import com.fintrack.fintrack.model.Categoria;
import com.fintrack.fintrack.model.CategoriaTipo;
import com.fintrack.fintrack.repository.CategoriaRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:seeder;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
class CategoriasPadraoSeederTest {

    @Autowired
    private CategoriaRepository categoriaRepository;
    @Autowired
    private CategoriasPadraoSeeder seeder;

    @Test
    void criaAsCategoriasPadraoNoInicioSemDuplicar() {
        int esperadas = CategoriasPadraoSeeder.RECEITAS.size() + CategoriasPadraoSeeder.DESPESAS.size();

        List<Categoria> padrao = categoriaRepository.findAllByDefaultCategoryTrue();
        assertEquals(esperadas, padrao.size());
        assertTrue(padrao.stream().allMatch(c -> c.getUsuario() == null));
        assertEquals(CategoriasPadraoSeeder.RECEITAS.size(),
                padrao.stream().filter(c -> c.getTipo() == CategoriaTipo.RECEITA).count());

        // Rodar de novo (outro reinício) não duplica.
        seeder.run(new DefaultApplicationArguments());
        assertEquals(esperadas, categoriaRepository.findAllByDefaultCategoryTrue().size());
    }
}
