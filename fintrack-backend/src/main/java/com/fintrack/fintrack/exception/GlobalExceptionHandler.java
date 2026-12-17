package com.fintrack.fintrack.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;

/**
 * Converte exceções conhecidas em respostas JSON com mensagem.
 * Só mensagens escritas de propósito (ApiException) chegam ao cliente;
 * detalhes internos, como erros de SQL, continuam fora da resposta.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ErroResponse> handleApiException(ApiException ex, HttpServletRequest request) {
        ResponseEntity<ErroResponse> resposta = build(ex.getStatus(), ex.getMessage(), request);
        if (ex.getTenteEmSegundos() == null) return resposta;
        return ResponseEntity.status(resposta.getStatusCode())
                .header(HttpHeaders.RETRY_AFTER, String.valueOf(ex.getTenteEmSegundos()))
                .body(resposta.getBody());
    }

    // Rede de segurança: restrições do banco (chave única, chave estrangeira)
    // que passaram pelas validações do serviço, por exemplo em requisições simultâneas.
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErroResponse> handleDataIntegrity(HttpServletRequest request) {
        return build(
                HttpStatus.CONFLICT,
                "A operação conflita com dados existentes (registro duplicado ou em uso).",
                request
        );
    }

    private ResponseEntity<ErroResponse> build(HttpStatus status, String message, HttpServletRequest request) {
        ErroResponse body = new ErroResponse(
                Instant.now(),
                status.value(),
                status.getReasonPhrase(),
                message,
                request.getRequestURI()
        );
        return ResponseEntity.status(status).body(body);
    }
}
