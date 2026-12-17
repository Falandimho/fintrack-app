package com.fintrack.fintrack.service;

import com.fintrack.fintrack.auth.UsuarioAtual;
import com.fintrack.fintrack.dto.despesa.DespesaInput;
import com.fintrack.fintrack.dto.despesa.DespesaOutput;
import com.fintrack.fintrack.dto.despesa.DespesaUpdate;
import com.fintrack.fintrack.exception.ApiException;
import com.fintrack.fintrack.model.Categoria;
import com.fintrack.fintrack.model.CategoriaTipo;
import com.fintrack.fintrack.model.Despesa;
import com.fintrack.fintrack.model.Usuario;
import com.fintrack.fintrack.repository.DespesaRepository;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class DespesaService {
    private final DespesaRepository despesaRepository;
    private final CategoriaService categoriaService;
    private final UsuarioService usuarioService;
    private final UsuarioAtual usuarioAtual;

    public DespesaService(DespesaRepository despesaRepository, CategoriaService categoriaService,
                          UsuarioService usuarioService, UsuarioAtual usuarioAtual) {
        this.despesaRepository = despesaRepository;
        this.categoriaService = categoriaService;
        this.usuarioService = usuarioService;
        this.usuarioAtual = usuarioAtual;
    }

    @Transactional
    public DespesaOutput cadastroDespesa(DespesaInput input) {
        Usuario usuario = usuarioAtual.get();
        Categoria categoria = categoriaService.buscarVisivel(input.categoriaId(), usuario.getId(), CategoriaTipo.DESPESA);
        validarValor(input.valor());

        Despesa despesa = new Despesa();
        BeanUtils.copyProperties(input, despesa);
        despesa.setUsuario(usuario);
        despesa.setCategoria(categoria);

        BigDecimal saldoAtual = usuarioService.atualizarSaldoUsuario(usuario, input.valor(), CategoriaTipo.DESPESA);
        return new DespesaOutput(despesaRepository.save(despesa), saldoAtual);
    }

    public List<DespesaOutput> getDespesas() {
        return despesaRepository.findAllByUsuarioId(usuarioAtual.id()).stream().map(DespesaOutput::new).toList();
    }

    @Transactional
    public DespesaOutput atualizarDespesa(DespesaUpdate update) {
        Despesa despesa = buscarDoUsuario(update.id());
        Usuario usuario = despesa.getUsuario();
        Categoria categoria = categoriaService.buscarVisivel(update.idCategoria(), usuario.getId(), CategoriaTipo.DESPESA);
        validarValor(update.valor());

        BigDecimal diferenca = update.valor().subtract(despesa.getValor());
        BeanUtils.copyProperties(update, despesa, "id");
        despesa.setCategoria(categoria);

        BigDecimal saldoAtual = usuarioService.atualizarSaldoUsuario(usuario, diferenca, CategoriaTipo.DESPESA);
        return new DespesaOutput(despesaRepository.save(despesa), saldoAtual);
    }

    @Transactional
    public void deletarDespesa(Long id) {
        Despesa despesa = buscarDoUsuario(id);
        usuarioService.atualizarSaldoUsuario(despesa.getUsuario(), despesa.getValor(), CategoriaTipo.RECEITA);
        despesaRepository.delete(despesa);
    }

    /** Despesa de outro usuário responde como inexistente (404), sem revelar que existe. */
    private Despesa buscarDoUsuario(Long id) {
        if (id == null) throw ApiException.requisicaoInvalida("Informe a despesa.");
        Long usuarioId = usuarioAtual.id();
        return despesaRepository.findById(id)
                .filter(r -> r.getUsuario().getId().equals(usuarioId))
                .orElseThrow(() -> ApiException.naoEncontrado("Despesa não encontrada."));
    }

    private static void validarValor(BigDecimal valor) {
        if (valor == null || valor.signum() <= 0) {
            throw ApiException.requisicaoInvalida("Informe um valor maior que zero.");
        }
    }
}
