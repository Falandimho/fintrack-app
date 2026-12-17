package com.fintrack.fintrack.service;

import com.fintrack.fintrack.dto.auth.CadastroInput;
import com.fintrack.fintrack.dto.auth.LoginInput;
import com.fintrack.fintrack.dto.auth.TrocaSenhaInput;
import com.fintrack.fintrack.exception.ApiException;
import com.fintrack.fintrack.model.CategoriaTipo;
import com.fintrack.fintrack.model.Usuario;
import com.fintrack.fintrack.repository.UsuarioRepository;
import com.fintrack.fintrack.seguranca.LimiteTentativas;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.regex.Pattern;

@Service
public class UsuarioService {
    private static final int NOME_MAX = 100;
    private static final int EMAIL_MAX = 254;
    private static final int SENHA_MIN = 8;
    /** o BCrypt só considera os primeiros 72 bytes da senha */
    private static final int SENHA_MAX_BYTES = 72;
    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final String CREDENCIAIS_INVALIDAS = "E-mail ou senha incorretos.";

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final LimiteTentativas limite;
    /** falhas seguidas numa conta (a partir do mesmo IP) e na troca de senha */
    private final int maxPorConta;
    /** falhas a partir de um IP somando todas as contas, e numa conta somando todos os IPs */
    private final int maxPorOrigem;
    /** hash de comparação para e-mails inexistentes: o login leva o mesmo tempo nos dois casos */
    private final String hashFalso;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder,
                          LimiteTentativas limite,
                          @Value("${fintrack.tentativas.max-por-conta:5}") int maxPorConta,
                          @Value("${fintrack.tentativas.max-por-origem:20}") int maxPorOrigem) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.limite = limite;
        this.maxPorConta = maxPorConta;
        this.maxPorOrigem = maxPorOrigem;
        this.hashFalso = passwordEncoder.encode("senha-que-nao-existe");
    }

    @Transactional
    public Usuario cadastrar(CadastroInput input) {
        String nome = input.nome() == null ? "" : input.nome().trim();
        if (nome.isEmpty()) {
            throw ApiException.requisicaoInvalida("Informe seu nome.");
        }
        if (nome.length() > NOME_MAX) {
            throw ApiException.requisicaoInvalida("O nome deve ter no máximo " + NOME_MAX + " caracteres.");
        }
        String email = normalizarEmail(input.email());
        if (email.isEmpty() || email.length() > EMAIL_MAX || !EMAIL.matcher(email).matches()) {
            throw ApiException.requisicaoInvalida("Informe um e-mail válido.");
        }
        String senha = validarNovaSenha(input.senha());
        if (usuarioRepository.findByEmailIgnoreCase(email).isPresent()) {
            throw ApiException.conflito("Já existe uma conta com este e-mail.");
        }

        Usuario usuario = new Usuario();
        usuario.setNome(nome);
        usuario.setEmail(email);
        usuario.setSenha(passwordEncoder.encode(senha));
        return usuarioRepository.save(usuario);
    }

    /**
     * Confere e-mail e senha. Antes de olhar a senha, aplica os limites de tentativas:
     * uma conta bloqueada recebe 429 mesmo com a senha certa, para que adivinhar não
     * continue rendendo informação. Contas inexistentes contam do mesmo jeito.
     */
    public Usuario autenticar(LoginInput input, String ip) {
        String email = normalizarEmail(input.email());
        String senha = input.senha() == null ? "" : input.senha();
        if (email.isEmpty() || senha.isEmpty()) {
            throw ApiException.requisicaoInvalida("Informe e-mail e senha.");
        }

        String chaveConta = "login:conta:" + email + "|" + ip;
        String chaveIp = "login:ip:" + ip;
        String chaveEmail = "login:email:" + email;
        limite.verificar(chaveConta, maxPorConta);
        limite.verificar(chaveIp, maxPorOrigem);
        limite.verificar(chaveEmail, maxPorOrigem);

        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(email).orElse(null);
        String hash = usuario != null && usuario.getSenha() != null ? usuario.getSenha() : hashFalso;
        boolean confere = passwordEncoder.matches(senha, hash);
        if (usuario == null || usuario.getSenha() == null || !confere) {
            limite.registrarFalha(chaveConta);
            limite.registrarFalha(chaveIp);
            limite.registrarFalha(chaveEmail);
            throw ApiException.naoAutenticado(CREDENCIAIS_INVALIDAS);
        }
        // acerto zera só a contagem deste par conta+IP; tentativas de outras origens seguem contando
        limite.limpar(chaveConta);
        return usuario;
    }

    /**
     * Troca a senha conferindo a atual. Marca o instante da troca: tokens emitidos
     * antes dele são recusados, encerrando as sessões abertas em outros lugares.
     */
    @Transactional
    public Usuario trocarSenha(Usuario usuario, TrocaSenhaInput input) {
        String atual = input.senhaAtual() == null ? "" : input.senhaAtual();
        if (atual.isEmpty()) {
            throw ApiException.requisicaoInvalida("Informe sua senha atual.");
        }
        // quem tem uma sessão aberta não pode ficar testando senhas para descobrir a atual
        String chave = "senha:usuario:" + usuario.getId();
        limite.verificar(chave, maxPorConta);
        // 400, não 401: senha errada aqui não significa sessão inválida
        if (usuario.getSenha() == null || !passwordEncoder.matches(atual, usuario.getSenha())) {
            limite.registrarFalha(chave);
            throw ApiException.requisicaoInvalida("A senha atual está incorreta.");
        }
        limite.limpar(chave);
        String nova = validarNovaSenha(input.novaSenha());
        if (nova.equals(atual)) {
            throw ApiException.requisicaoInvalida("A nova senha deve ser diferente da atual.");
        }

        usuario.setSenha(passwordEncoder.encode(nova));
        usuario.setSenhaAlteradaEm(Instant.now().truncatedTo(ChronoUnit.SECONDS));
        return usuarioRepository.save(usuario);
    }

    public BigDecimal atualizarSaldoUsuario(Usuario usuario, BigDecimal valor, CategoriaTipo tipo) {
        BigDecimal saldoAtual = usuario.getSaldoAtual();
        usuario.setSaldoAtual(tipo == CategoriaTipo.RECEITA ? saldoAtual.add(valor) : saldoAtual.subtract(valor));
        usuarioRepository.save(usuario);
        return usuario.getSaldoAtual();
    }

    private static String validarNovaSenha(String senha) {
        String valor = senha == null ? "" : senha;
        if (valor.length() < SENHA_MIN) {
            throw ApiException.requisicaoInvalida("A senha deve ter pelo menos " + SENHA_MIN + " caracteres.");
        }
        if (valor.getBytes(StandardCharsets.UTF_8).length > SENHA_MAX_BYTES) {
            throw ApiException.requisicaoInvalida("A senha deve ter no máximo " + SENHA_MAX_BYTES + " caracteres.");
        }
        return valor;
    }

    private static String normalizarEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
