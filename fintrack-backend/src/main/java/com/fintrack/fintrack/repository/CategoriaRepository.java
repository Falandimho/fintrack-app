package com.fintrack.fintrack.repository;

import com.fintrack.fintrack.model.Categoria;
import com.fintrack.fintrack.model.CategoriaTipo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {
    List<Categoria> findAllByDefaultCategoryTrueOrUsuario_Id(Long idUsuario);

    List<Categoria> findAllByDefaultCategoryTrue();

    /**
     * Existe outra categoria com esse nome e tipo entre as que o usuário vê
     * (padrão + dele)? {@code ignorarId} exclui a própria categoria numa edição;
     * use 0 na criação (ids começam em 1).
     */
    @Query("""
            select count(c) > 0 from Categoria c
            left join c.usuario u
            where c.tipo = :tipo
              and lower(trim(c.nome)) = lower(trim(:nome))
              and (c.defaultCategory = true or u.id = :usuarioId)
              and c.id <> :ignorarId
            """)
    boolean existeNomeVisivelAoUsuario(
            @Param("nome") String nome,
            @Param("tipo") CategoriaTipo tipo,
            @Param("usuarioId") Long usuarioId,
            @Param("ignorarId") Long ignorarId
    );
}
