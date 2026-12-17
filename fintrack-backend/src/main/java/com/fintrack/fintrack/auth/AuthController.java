package com.fintrack.fintrack.auth;

import com.fintrack.fintrack.dto.auth.AuthOutput;
import com.fintrack.fintrack.dto.auth.CadastroInput;
import com.fintrack.fintrack.dto.auth.LoginInput;
import com.fintrack.fintrack.dto.auth.TrocaSenhaInput;
import com.fintrack.fintrack.dto.usuario.UsuarioPerfilOutput;
import com.fintrack.fintrack.service.UsuarioService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {
    private final UsuarioService usuarioService;
    private final TokenService tokenService;
    private final UsuarioAtual usuarioAtual;

    public AuthController(UsuarioService usuarioService, TokenService tokenService, UsuarioAtual usuarioAtual) {
        this.usuarioService = usuarioService;
        this.tokenService = tokenService;
        this.usuarioAtual = usuarioAtual;
    }

    @PostMapping("/cadastro")
    public ResponseEntity<AuthOutput> cadastro(@RequestBody CadastroInput input) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(tokenService.emitir(usuarioService.cadastrar(input)));
    }

    @PostMapping("/login")
    public AuthOutput login(@RequestBody LoginInput input, HttpServletRequest request) {
        // com server.forward-headers-strategy=native, é o IP do cliente (X-Forwarded-For do nginx)
        return tokenService.emitir(usuarioService.autenticar(input, request.getRemoteAddr()));
    }

    /** Devolve um token novo: a sessão atual continua, as demais são encerradas. */
    @PutMapping("/senha")
    public AuthOutput trocarSenha(@RequestBody TrocaSenhaInput input) {
        return tokenService.emitir(usuarioService.trocarSenha(usuarioAtual.get(), input));
    }

    @GetMapping("/me")
    public UsuarioPerfilOutput me() {
        return new UsuarioPerfilOutput(usuarioAtual.get());
    }
}
