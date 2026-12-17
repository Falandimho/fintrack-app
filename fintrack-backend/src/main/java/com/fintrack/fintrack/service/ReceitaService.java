package com.fintrack.fintrack.service;

import com.fintrack.fintrack.auth.UsuarioAtual;
import com.fintrack.fintrack.dto.receita.ReceitaInput;
import com.fintrack.fintrack.dto.receita.ReceitaOutput;
import com.fintrack.fintrack.dto.receita.ReceitaUpdate;
import com.fintrack.fintrack.exception.ApiException;
import com.fintrack.fintrack.model.Categoria;
import com.fintrack.fintrack.model.CategoriaTipo;
import com.fintrack.fintrack.model.Receita;
import com.fintrack.fintrack.model.Usuario;
import com.fintrack.fintrack.repository.ReceitaRepository;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ReceitaService {
    private final ReceitaRepository receitaRepository;
    private final CategoriaService categoriaService;
    private final UsuarioService usuarioService;
    private final UsuarioAtual usuarioAtual;

    public ReceitaService(ReceitaRepository receitaRepository, CategoriaService categoriaService,
                          UsuarioService usuarioService, UsuarioAtual usuarioAtual) {
        this.receitaRepository = receitaRepository;
        this.categoriaService = categoriaService;
        this.usuarioService = usuarioService;
        this.usuarioAtual = usuarioAtual;
    }

    @Transactional
    public ReceitaOutput cadastroReceita(ReceitaInput input) {
        Usuario usuario = usuarioAtual.get();
        Categoria categoria = categoriaService.buscarVisivel(input.categoriaId(), usuario.getId(), CategoriaTipo.RECEITA);
        validarValor(input.valor());

        Receita receita = new Receita();
        BeanUtils.copyProperties(input, receita);
        receita.setUsuario(usuario);
        receita.setCategoria(categoria);

        BigDecimal saldoAtual = usuarioService.atualizarSaldoUsuario(usuario, input.valor(), CategoriaTipo.RECEITA);
        return new ReceitaOutput(receitaRepository.save(receita), saldoAtual);
    }

    public List<ReceitaOutput> getReceitas() {
        return receitaRepository.findAllByUsuarioId(usuarioAtual.id()).stream().map(ReceitaOutput::new).toList();
    }

    @Transactional
    public ReceitaOutput atualizarReceita(ReceitaUpdate update) {
        Receita receita = buscarDoUsuario(update.id());
        Usuario usuario = receita.getUsuario();
        Categoria categoria = categoriaService.buscarVisivel(update.categoriaId(), usuario.getId(), CategoriaTipo.RECEITA);
        validarValor(update.valor());

        BigDecimal diferenca = update.valor().subtract(receita.getValor());
        BeanUtils.copyProperties(update, receita, "id");
        receita.setCategoria(categoria);

        BigDecimal saldoAtual = usuarioService.atualizarSaldoUsuario(usuario, diferenca, CategoriaTipo.RECEITA);
        return new ReceitaOutput(receitaRepository.save(receita), saldoAtual);
    }

    @Transactional
    public void deletarReceita(Long id) {
        Receita receita = buscarDoUsuario(id);
        usuarioService.atualizarSaldoUsuario(receita.getUsuario(), receita.getValor(), CategoriaTipo.DESPESA);
        receitaRepository.delete(receita);
    }

    /** Receita de outro usuário responde como inexistente (404), sem revelar que existe. */
    private Receita buscarDoUsuario(Long id) {
        if (id == null) throw ApiException.requisicaoInvalida("Informe a receita.");
        Long usuarioId = usuarioAtual.id();
        return receitaRepository.findById(id)
                .filter(r -> r.getUsuario().getId().equals(usuarioId))
                .orElseThrow(() -> ApiException.naoEncontrado("Receita não encontrada."));
    }

    private static void validarValor(BigDecimal valor) {
        if (valor == null || valor.signum() <= 0) {
            throw ApiException.requisicaoInvalida("Informe um valor maior que zero.");
        }
    }
}
