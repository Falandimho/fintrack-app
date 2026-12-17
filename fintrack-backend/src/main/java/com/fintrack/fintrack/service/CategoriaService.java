package com.fintrack.fintrack.service;

import com.fintrack.fintrack.auth.UsuarioAtual;

import com.fintrack.fintrack.dto.categoria.CategoriaInput;
import com.fintrack.fintrack.dto.categoria.CategoriaOutput;
import com.fintrack.fintrack.dto.categoria.CategoriaUpdate;
import com.fintrack.fintrack.exception.ApiException;
import com.fintrack.fintrack.model.Categoria;
import com.fintrack.fintrack.model.CategoriaTipo;
import com.fintrack.fintrack.model.Usuario;
import com.fintrack.fintrack.repository.CategoriaRepository;
import com.fintrack.fintrack.repository.DespesaRepository;
import com.fintrack.fintrack.repository.ReceitaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoriaService {
    private static final int NOME_MAX = 50;

    @Autowired
    private CategoriaRepository categoriaRepository;
    @Autowired
    private DespesaRepository despesaRepository;
    @Autowired
    private ReceitaRepository receitaRepository;

    @Autowired
    private UsuarioAtual usuarioAtual;

    @Transactional
    public void cadastroCategoria(CategoriaInput categoriaInput) {
        Usuario usuario = usuarioAtual.get();

        String nome = validarNome(categoriaInput.nome());
        CategoriaTipo tipo = categoriaInput.tipo();
        if (tipo == null) {
            throw ApiException.requisicaoInvalida("Informe o tipo da categoria (RECEITA ou DESPESA).");
        }
        validarNomeUnico(nome, tipo, usuario.getId(), 0L);

        Categoria categoria = new Categoria();
        categoria.setNome(nome);
        categoria.setTipo(tipo);
        categoria.setDefaultCategory(false);
        categoria.setUsuario(usuario);
        categoriaRepository.save(categoria);
    }

    public List<CategoriaOutput> listCategorias() {
        return categoriaRepository.findAllByDefaultCategoryTrueOrUsuario_Id(usuarioAtual.id())
                .stream()
                .map(CategoriaOutput::new)
                .toList();
    }

    @Transactional
    public CategoriaOutput editarCategoria(CategoriaUpdate categoriaUpdate) {
        if (categoriaUpdate.id() == null) {
            throw ApiException.requisicaoInvalida("Informe a categoria.");
        }
        Categoria categoria = buscarPersonalizada(categoriaUpdate.id(), "alteradas");

        // Campos ausentes mantêm o valor atual.
        String nome = categoriaUpdate.nome() == null
                ? categoria.getNome()
                : validarNome(categoriaUpdate.nome());
        CategoriaTipo tipo = categoriaUpdate.tipo() == null
                ? categoria.getTipo()
                : categoriaUpdate.tipo();

        if (tipo != categoria.getTipo()) {
            long emUso = contarLancamentos(categoria.getId());
            if (emUso > 0) {
                throw ApiException.conflito(
                        "Não é possível mudar o tipo de uma categoria usada em " + lancamentos(emUso) + "."
                );
            }
        }
        validarNomeUnico(nome, tipo, categoria.getUsuario().getId(), categoria.getId());

        categoria.setNome(nome);
        categoria.setTipo(tipo);
        return new CategoriaOutput(categoriaRepository.save(categoria));
    }

    @Transactional
    public void deletarCategoria(Long id) {
        Categoria categoria = buscarPersonalizada(id, "excluídas");

        long emUso = contarLancamentos(id);
        if (emUso > 0) {
            throw ApiException.conflito(
                    "A categoria \"" + categoria.getNome() + "\" está em uso em " + lancamentos(emUso)
                            + ". Exclua esses lançamentos antes de remover a categoria."
            );
        }

        categoriaRepository.delete(categoria);
    }

    /**
     * Categoria que o usuário pode usar num lançamento: uma padrão ou uma dele,
     * do tipo do lançamento. Categoria de outro usuário responde como inexistente.
     */
    public Categoria buscarVisivel(Long id, Long usuarioId, CategoriaTipo tipo) {
        if (id == null) {
            throw ApiException.requisicaoInvalida("Informe a categoria.");
        }
        Categoria categoria = categoriaRepository.findById(id)
                .filter(c -> ehPadrao(c) || c.getUsuario().getId().equals(usuarioId))
                .orElseThrow(() -> ApiException.naoEncontrado("Categoria não encontrada."));
        if (categoria.getTipo() != tipo) {
            throw ApiException.requisicaoInvalida(
                    "A categoria \"" + categoria.getNome() + "\" não é de " + tipo.name().toLowerCase() + ".");
        }
        return categoria;
    }

    /** Categorias padrão são compartilhadas por todos os usuários: só leitura. */
    private Categoria buscarPersonalizada(Long id, String acao) {
        Long usuarioId = usuarioAtual.id();
        Categoria categoria = categoriaRepository.findById(id)
                .filter(c -> ehPadrao(c) || c.getUsuario().getId().equals(usuarioId))
                .orElseThrow(() -> ApiException.naoEncontrado("Categoria não encontrada."));

        if (ehPadrao(categoria)) {
            throw ApiException.proibido("Categorias padrão não podem ser " + acao + ".");
        }
        return categoria;
    }

    private static boolean ehPadrao(Categoria categoria) {
        return Boolean.TRUE.equals(categoria.getDefaultCategory()) || categoria.getUsuario() == null;
    }

    private String validarNome(String nome) {
        String limpo = nome == null ? "" : nome.trim();
        if (limpo.isEmpty()) {
            throw ApiException.requisicaoInvalida("Informe o nome da categoria.");
        }
        if (limpo.length() > NOME_MAX) {
            throw ApiException.requisicaoInvalida("O nome deve ter no máximo " + NOME_MAX + " caracteres.");
        }
        return limpo;
    }

    private void validarNomeUnico(String nome, CategoriaTipo tipo, Long usuarioId, Long ignorarId) {
        if (categoriaRepository.existeNomeVisivelAoUsuario(nome, tipo, usuarioId, ignorarId)) {
            throw ApiException.conflito(
                    "Já existe uma categoria de " + tipo.name().toLowerCase() + " chamada \"" + nome + "\"."
            );
        }
    }

    private long contarLancamentos(Long categoriaId) {
        return despesaRepository.countByCategoria_Id(categoriaId)
                + receitaRepository.countByCategoria_Id(categoriaId);
    }

    private static String lancamentos(long n) {
        return n + (n == 1 ? " lançamento" : " lançamentos");
    }
}
