package com.fintrack.fintrack.controller;

import com.fintrack.fintrack.auth.UsuarioAtual;
import com.fintrack.fintrack.dto.usuario.UsuarioSaldoOutput;
import org.springframework.web.bind.annotation.*;

/** Dados da conta logada. Cadastro e login ficam em /auth. */
@RestController
@RequestMapping("/user")
public class UsuarioController {
    private final UsuarioAtual usuarioAtual;

    public UsuarioController(UsuarioAtual usuarioAtual) {
        this.usuarioAtual = usuarioAtual;
    }

    @GetMapping("/saldo")
    public UsuarioSaldoOutput buscarSaldoUsuario() {
        return new UsuarioSaldoOutput(usuarioAtual.get());
    }
}
