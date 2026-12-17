package com.fintrack.fintrack.auth;

import com.fintrack.fintrack.exception.ApiException;
import com.fintrack.fintrack.model.Usuario;
import com.fintrack.fintrack.repository.UsuarioRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

/**
 * Usuário dono do token da requisição. Toda leitura e escrita de dados passa por
 * aqui: o usuário nunca vem do corpo ou da URL, então ninguém acessa dados alheios.
 */
@Component
public class UsuarioAtual {
    private final UsuarioRepository usuarioRepository;

    public UsuarioAtual(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public Long id() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof Jwt jwt)) {
            throw ApiException.naoAutenticado("Entre na sua conta para continuar.");
        }
        try {
            return Long.valueOf(jwt.getSubject());
        } catch (NumberFormatException e) {
            throw ApiException.naoAutenticado("Sessão inválida. Entre novamente.");
        }
    }

    public Usuario get() {
        // conta removida depois de o token ser emitido
        return usuarioRepository.findById(id())
                .orElseThrow(() -> ApiException.naoAutenticado("Sessão inválida. Entre novamente."));
    }
}
