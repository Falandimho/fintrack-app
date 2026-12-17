package com.fintrack.fintrack.seguranca;

import com.fintrack.fintrack.exception.ApiException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Conta tentativas que falharam (senha errada) por chave — conta, IP, usuário — e
 * bloqueia a chave quando ela passa do limite dentro da janela. O bloqueio dura até
 * a janela da primeira falha acabar; um acerto zera a contagem daquela chave.
 *
 * Fica em memória: vale para uma instância do backend e zera quando ele reinicia.
 * Com mais de uma instância, troque por um armazenamento compartilhado (ex.: Redis).
 */
@Component
public class LimiteTentativas {
    /** acima disto, entradas vencidas são varridas para o mapa não crescer sem fim */
    private static final int VARRER_ACIMA_DE = 10_000;

    private final Map<String, Janela> janelas = new ConcurrentHashMap<>();
    private final Duration duracao;
    private final Clock relogio;

    @Autowired
    public LimiteTentativas(@Value("${fintrack.tentativas.janela-minutos:15}") long minutos) {
        this(Duration.ofMinutes(minutos), Clock.systemUTC());
    }

    /** para testes: janela e relógio controlados */
    LimiteTentativas(Duration duracao, Clock relogio) {
        this.duracao = duracao;
        this.relogio = relogio;
    }

    /** Lança 429 se a chave já chegou ao limite. Chame antes de conferir a senha. */
    public void verificar(String chave, int limite) {
        Janela janela = janelas.get(chave);
        Instant agora = relogio.instant();
        if (janela == null || janela.vencida(agora)) return;
        if (janela.falhas >= limite) {
            long segundos = Math.max(1, Duration.between(agora, janela.fim).toSeconds());
            long minutos = (segundos + 59) / 60;
            throw ApiException.muitasTentativas(
                    "Muitas tentativas sem sucesso. Tente novamente em "
                            + minutos + (minutos == 1 ? " minuto." : " minutos."),
                    segundos);
        }
    }

    public void registrarFalha(String chave) {
        Instant agora = relogio.instant();
        janelas.compute(chave, (k, atual) -> {
            Janela janela = atual == null || atual.vencida(agora) ? new Janela(agora.plus(duracao)) : atual;
            janela.falhas++;
            return janela;
        });
        if (janelas.size() > VARRER_ACIMA_DE) {
            janelas.values().removeIf(j -> j.vencida(agora));
        }
    }

    public void limpar(String chave) {
        janelas.remove(chave);
    }

    private static final class Janela {
        final Instant fim;
        volatile int falhas;

        Janela(Instant fim) {
            this.fim = fim;
        }

        boolean vencida(Instant agora) {
            return !agora.isBefore(fim);
        }
    }
}
