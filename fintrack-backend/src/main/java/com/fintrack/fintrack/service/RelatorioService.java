package com.fintrack.fintrack.service;

import com.fintrack.fintrack.auth.UsuarioAtual;

import com.fintrack.fintrack.dto.relatorio.RelatorioCategoria;
import com.fintrack.fintrack.dto.relatorio.RelatorioPeriodo;
import com.fintrack.fintrack.model.CategoriaTipo;
import com.fintrack.fintrack.model.Despesa;
import com.fintrack.fintrack.model.Receita;
import com.fintrack.fintrack.model.Usuario;
import com.fintrack.fintrack.repository.DespesaRepository;
import com.fintrack.fintrack.repository.ReceitaRepository;
import com.fintrack.fintrack.repository.UsuarioRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class RelatorioService {
    private final UsuarioAtual usuarioAtual;
    private final DespesaRepository despesaRepository;
    private final ReceitaRepository receitaRepository;

    public RelatorioService(UsuarioAtual usuarioAtual,
                            DespesaRepository despesaRepository,
                            ReceitaRepository receitaRepository) {
        this.usuarioAtual = usuarioAtual;
        this.despesaRepository = despesaRepository;
        this.receitaRepository = receitaRepository;
    }

    public RelatorioCategoria gerarRelatorioPorCategoria(
            Long categoriaId,
            CategoriaTipo categoriaTipo,
            LocalDate dataInicio,
            LocalDate dataFim
    ) {
        var usuario = usuarioAtual.get();

        RelatorioCategoria relatorio = null;

        if (categoriaTipo == CategoriaTipo.DESPESA) {
            relatorio = despesaRepository.gerarRelatorioPorCategoria(
                    usuario.getId(),
                    categoriaId,
                    dataInicio,
                    dataFim
            );
        } else if (categoriaTipo == CategoriaTipo.RECEITA) {
            relatorio = receitaRepository.gerarRelatorioPorCategoria(
                    usuario.getId(),
                    categoriaId,
                    dataInicio,
                    dataFim
            );
        } else {
            throw new RuntimeException("Tipo de categoria inválido: " + categoriaTipo);
        }

        if (relatorio == null) {
            throw new RuntimeException("Nenhum dado encontrado para categoria ID " + categoriaId
                    + " no período de " + dataInicio + " a " + dataFim);
        }

        return relatorio;
    }

    public RelatorioPeriodo getSaldoPorPeriodo(LocalDate dataInicio, LocalDate dataFim) {
        Long usuarioId = usuarioAtual.id();
        List<Receita> receitas = receitaRepository.findAllByUsuarioIdAndDataReceitaBetween(usuarioId, dataInicio, dataFim);
        List<Despesa> despesas = despesaRepository.findAllByUsuarioIdAndDataDespesaBetween(usuarioId, dataInicio, dataFim);

        BigDecimal valorReceita = BigDecimal.ZERO;
        BigDecimal valorDespesa = BigDecimal.ZERO;
        for (Receita receita : receitas) {
            valorReceita = valorReceita.add(receita.getValor());
        }

        for (Despesa despesa : despesas) {
            valorDespesa = valorDespesa.add(despesa.getValor());
        }

        BigDecimal valorLiquido = valorReceita.subtract(valorDespesa);

        return new RelatorioPeriodo(valorReceita, valorDespesa, valorLiquido, (long) despesas.size(), (long) receitas.size());
    }

}
