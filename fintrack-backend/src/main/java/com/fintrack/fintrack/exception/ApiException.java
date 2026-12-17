package com.fintrack.fintrack.exception;

import org.springframework.http.HttpStatus;

/**
 * Erro de regra de negócio com status HTTP e mensagem pensada para o usuário.
 * A mensagem é devolvida no corpo da resposta pelo {@link GlobalExceptionHandler}.
 */
public class ApiException extends RuntimeException {
    private final HttpStatus status;
    /** segundos até poder tentar de novo (vira o header Retry-After); null se não se aplica */
    private final Long tenteEmSegundos;

    public ApiException(HttpStatus status, String message) {
        this(status, message, null);
    }

    private ApiException(HttpStatus status, String message, Long tenteEmSegundos) {
        super(message);
        this.status = status;
        this.tenteEmSegundos = tenteEmSegundos;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public Long getTenteEmSegundos() {
        return tenteEmSegundos;
    }

    public static ApiException muitasTentativas(String message, long tenteEmSegundos) {
        return new ApiException(HttpStatus.TOO_MANY_REQUESTS, message, tenteEmSegundos);
    }

    public static ApiException naoAutenticado(String message) {
        return new ApiException(HttpStatus.UNAUTHORIZED, message);
    }

    public static ApiException naoEncontrado(String message) {
        return new ApiException(HttpStatus.NOT_FOUND, message);
    }

    public static ApiException requisicaoInvalida(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, message);
    }

    public static ApiException proibido(String message) {
        return new ApiException(HttpStatus.FORBIDDEN, message);
    }

    public static ApiException conflito(String message) {
        return new ApiException(HttpStatus.CONFLICT, message);
    }
}
