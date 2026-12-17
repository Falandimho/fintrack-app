package com.fintrack.fintrack.controller;

import com.fintrack.fintrack.dto.despesa.DespesaInput;
import com.fintrack.fintrack.dto.despesa.DespesaOutput;
import com.fintrack.fintrack.dto.despesa.DespesaUpdate;
import com.fintrack.fintrack.service.DespesaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/despesa")
public class DespesaController {
    private final DespesaService despesaService;
    public DespesaController(DespesaService despesaService) {
        this.despesaService = despesaService;
    }

    @PostMapping
    public ResponseEntity<DespesaOutput> cadastrarDespesa(@RequestBody DespesaInput despesaInput) {
        return ResponseEntity.status(HttpStatus.CREATED).body(despesaService.cadastroDespesa(despesaInput));
    }

    @GetMapping
    public ResponseEntity<List<DespesaOutput>> listarDespesas() {
        return ResponseEntity.ok().body(despesaService.getDespesas());
    }

    @PutMapping
    public ResponseEntity<DespesaOutput> atualizarDespesa(@RequestBody DespesaUpdate despesaUpdate) {
        DespesaOutput despesaOutput = despesaService.atualizarDespesa(despesaUpdate);
        return ResponseEntity.ok().body(despesaOutput);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removerDespesa(@PathVariable Long id) {
        despesaService.deletarDespesa(id);
        return ResponseEntity.noContent().build();
    }
}
