package com.fintrack.fintrack.dto.auth;

import com.fintrack.fintrack.dto.usuario.UsuarioPerfilOutput;

import java.time.Instant;

public record AuthOutput(String token, Instant expiraEm, UsuarioPerfilOutput usuario) {
}
