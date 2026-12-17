package com.fintrack.fintrack.seguranca;

import com.fintrack.fintrack.exception.ApiException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class LimiteTentativasTest {

    /** relógio que o teste avança à mão */
    static final class Relogio extends Clock {
        Instant agora = Instant.parse("2026-01-01T12:00:00Z");

        void avancar(Duration d) { agora = agora.plus(d); }

        @Override public ZoneId getZone() { return ZoneId.of("UTC"); }
        @Override public Clock withZone(ZoneId zone) { return this; }
        @Override public Instant instant() { return agora; }
    }

    private final Relogio relogio = new Relogio();
    private final LimiteTentativas limite = new LimiteTentativas(Duration.ofMinutes(15), relogio);

    private void falhar(String chave, int vezes) {
        for (int i = 0; i < vezes; i++) limite.registrarFalha(chave);
    }

    @Test
    void liberaAteOLimiteEBloqueiaDepois() {
        falhar("a", 4);
        assertThatCode(() -> limite.verificar("a", 5)).doesNotThrowAnyException();

        falhar("a", 1);
        assertThatThrownBy(() -> limite.verificar("a", 5))
                .isInstanceOfSatisfying(ApiException.class, e -> {
                    assertThat(e.getStatus()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
                    assertThat(e.getTenteEmSegundos()).isEqualTo(15 * 60);
                    assertThat(e.getMessage()).contains("15 minutos");
                });
    }

    @Test
    void bloqueioAcabaQuandoAJanelaDaPrimeiraFalhaTermina() {
        falhar("a", 3);
        relogio.avancar(Duration.ofMinutes(10));
        falhar("a", 2); // ainda na mesma janela: 5 falhas

        assertThatThrownBy(() -> limite.verificar("a", 5))
                .isInstanceOfSatisfying(ApiException.class,
                        e -> assertThat(e.getTenteEmSegundos()).isEqualTo(5 * 60));

        relogio.avancar(Duration.ofMinutes(5));
        assertThatCode(() -> limite.verificar("a", 5)).doesNotThrowAnyException();

        // janela nova: volta a contar do zero
        falhar("a", 4);
        assertThatCode(() -> limite.verificar("a", 5)).doesNotThrowAnyException();
    }

    @Test
    void acertoZeraAChaveEChavesSaoIndependentes() {
        falhar("a", 5);
        falhar("b", 5);
        limite.limpar("a");

        assertThatCode(() -> limite.verificar("a", 5)).doesNotThrowAnyException();
        assertThatThrownBy(() -> limite.verificar("b", 5)).isInstanceOf(ApiException.class);
        assertThatCode(() -> limite.verificar("c", 5)).doesNotThrowAnyException();
    }

    @Test
    void mensagemUsaSingularNoUltimoMinuto() {
        falhar("a", 5);
        relogio.avancar(Duration.ofMinutes(14).plusSeconds(30));
        assertThatThrownBy(() -> limite.verificar("a", 5)).hasMessageContaining("1 minuto.");
    }
}
