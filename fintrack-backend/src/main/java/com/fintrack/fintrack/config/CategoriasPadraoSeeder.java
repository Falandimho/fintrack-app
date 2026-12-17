package com.fintrack.fintrack.config;

import com.fintrack.fintrack.model.Categoria;
import com.fintrack.fintrack.model.CategoriaTipo;
import com.fintrack.fintrack.repository.CategoriaRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Garante as categorias padrão (compartilhadas por todos os usuários) a cada
 * início da aplicação. Só insere as que faltam, então pode rodar sempre: num
 * banco novo (como no deploy) cria todas; num banco que já as tem, não faz nada.
 */
@Component
public class CategoriasPadraoSeeder implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(CategoriasPadraoSeeder.class);

    static final List<String> RECEITAS = List.of(
            "Salário",
            "Freelance / Serviços",
            "Investimentos",
            "Benefícios",
            "Reembolsos",
            "Vendas",
            "Outros"
    );

    static final List<String> DESPESAS = List.of(
            "Moradia",
            "Alimentação",
            "Transporte",
            "Comunicação",
            "Saúde",
            "Educação",
            "Lazer",
            "Vestuário",
            "Dívidas e Obrigações",
            "Impostos e Taxas",
            "Pets",
            "Manutenção",
            "Presentes e Doações",
            "Outros"
    );

    private final CategoriaRepository categoriaRepository;

    public CategoriasPadraoSeeder(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        Set<String> existentes = categoriaRepository.findAllByDefaultCategoryTrue().stream()
                .map(c -> chave(c.getNome(), c.getTipo()))
                .collect(Collectors.toSet());

        int criadas = criarFaltantes(RECEITAS, CategoriaTipo.RECEITA, existentes)
                + criarFaltantes(DESPESAS, CategoriaTipo.DESPESA, existentes);

        if (criadas > 0) {
            log.info("Categorias padrão criadas: {}", criadas);
        }
    }

    private int criarFaltantes(List<String> nomes, CategoriaTipo tipo, Set<String> existentes) {
        int criadas = 0;
        for (String nome : nomes) {
            if (existentes.contains(chave(nome, tipo))) {
                continue;
            }
            Categoria categoria = new Categoria();
            categoria.setNome(nome);
            categoria.setTipo(tipo);
            categoria.setDefaultCategory(true);
            categoriaRepository.save(categoria);
            criadas++;
        }
        return criadas;
    }

    private static String chave(String nome, CategoriaTipo tipo) {
        return tipo + "|" + (nome == null ? "" : nome.trim().toLowerCase(Locale.ROOT));
    }
}
