package com.fintrack.fintrack.controller;

import com.fintrack.fintrack.dto.relatorio.RelatorioCategoria;
import com.fintrack.fintrack.dto.relatorio.RelatorioPeriodo;
import com.fintrack.fintrack.model.CategoriaTipo;
import com.fintrack.fintrack.service.RelatorioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/relatorio")
public class RelatorioController {
    private final RelatorioService relatorioService;

    public RelatorioController(RelatorioService relatorioService) {
        this.relatorioService = relatorioService;
    }

    @GetMapping
    public ResponseEntity<RelatorioCategoria> getRelatorioCategoria(
            @RequestParam Long categoriaId,
            @RequestParam CategoriaTipo categoriaTipo,
            @RequestParam LocalDate dataInicio,
            @RequestParam LocalDate dataFim
    ){
        return ResponseEntity.ok(relatorioService.gerarRelatorioPorCategoria(
                categoriaId, categoriaTipo, dataInicio, dataFim));
    }

    @GetMapping("/saldo/periodo")
    public RelatorioPeriodo buscarSaldoPeriodo(
            @RequestParam LocalDate dataInicio,
            @RequestParam LocalDate dataFim
    ) {
        return relatorioService.getSaldoPorPeriodo(dataInicio, dataFim);
    }
}
