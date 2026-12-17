package com.fintrack.fintrack.auth;

import com.fintrack.fintrack.dto.auth.AuthOutput;
import com.fintrack.fintrack.dto.usuario.UsuarioPerfilOutput;
import com.fintrack.fintrack.model.Usuario;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;

/** Emite o token de acesso: subject = id do usuário, válido por fintrack.jwt.validade-horas. */
@Service
public class TokenService {
    private final JwtEncoder encoder;
    private final Duration validade;

    public TokenService(JwtEncoder encoder, @Value("${fintrack.jwt.validade-horas:12}") long horas) {
        this.encoder = encoder;
        this.validade = Duration.ofHours(horas);
    }

    public AuthOutput emitir(Usuario usuario) {
        Instant agora = Instant.now();
        Instant expira = agora.plus(validade);
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("fintrack")
                .subject(String.valueOf(usuario.getId()))
                .issuedAt(agora)
                .expiresAt(expira)
                .build();
        String token = encoder.encode(JwtEncoderParameters.from(
                JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
        return new AuthOutput(token, expira, new UsuarioPerfilOutput(usuario));
    }
}
