"use client";

// C-04/C-05 — Cadastro de contratante ZELO. Passo 0 escolhe Pessoa física (6 passos)
// ou Pessoa jurídica (7 passos), com WizardProgress. PF: identificação (documento
// com formato de CPF validado e maioridade), contatos confirmados por código,
// cidade/UF, senha, Termos e Privacidade — cada aceite em checkbox desmarcado por
// padrão, liberado após rolar o resumo. PJ: empresa (razão social, CNPJ validado)
// e responsável legal (CPF e maioridade). Menor de 18 anos é bloqueado com texto.
// C-15/AD-54 — documento duplicado: um documento por conta de contratante (CPF e
// CNPJ da empresa) é conferido antecipadamente, no passo em que é informado, contra
// as contas de contratante existentes; documento já usado bloqueia o avanço com
// cartão âmbar e oferta de recuperação da conta original. Overlap com perfil de
// profissional é permitido: a trava anti-autocontratação segue aplicando no envio
// do primeiro pedido.
// Trava anti-autocontratação: se o documento já existe em perfil de profissional,
// um aviso explicativo informa o bloqueio no envio do primeiro pedido — o cadastro
// não é bloqueado. Ao concluir, cria User + Contratante e entra no ZELO.
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HydrationGate } from "@/components/shell";
import {
  ScreenTitle,
  Button, Card, CardTitle, Caption, Field, Input, Select, Segmented, WizardProgress,
  FixedNotice, WarningCard, toast,
} from "@/components/kit";
import { useApp } from "@/lib/store";
import { K } from "@/lib/constants";
import { UFS } from "../_components/uf-lista";
import {
  forcaSenha, maiorDeDezoito, maskCPF, maskCNPJ, maskTelefone, normalizarDocumento,
  nowISO, onlyDigits, rolarTopoSuave, uid, validarCPF, validarCNPJ, validarEmail,
} from "@/lib/utils";

const VERSAO_TERMOS = "v2.1-2026-11-01";
const VERSAO_PRIV = "v2.1-2026-11-01";

const RESUMO_TERMOS = [
  "O ZELO é a aplicação para encontrar, combinar e acompanhar serviços de limpeza e serviços correlatos. A busca devolve profissionais conforme os critérios declarados.",
  "Sem vínculo de trabalho: a contratação é celebrada diretamente entre você e a profissional. A plataforma não custodia nem movimenta valores de serviço.",
  "Serviços, limites e experiência são autodeclarações da profissional, publicadas com rótulo factual que informa o que foi e o que não foi conferido.",
  "Pedidos dirigidos a um perfil de profissional com o mesmo documento do seu cadastro são bloqueados no envio, com aviso explicativo — nada é registrado contra a conta.",
  "Exclusão de conta é autoatendimento; registros com prazo legal permanecem guardados.",
].join("\n\n");

const RESUMO_PRIV = [
  "Coletamos no cadastro: pessoa física — nome, documento com formato de CPF validado, nascimento (maioridade), contatos confirmados por código, cidade/UF, bairro-base opcional e senha; pessoa jurídica — razão social, CNPJ validado, documento e nascimento do responsável legal e os mesmos contatos.",
  "Nunca coletamos: credenciais de acesso a imóveis, fotos de imóveis, dados de acompanhantes, dados de saúde e dados de terceiros não usuários.",
  "As profissionais selecionadas recebem apenas o que o pedido precisa: escopo, retrato do imóvel, janela, faixa pretendida, prioridades e o nome de exibição do contratante.",
  "Retenção resumida: acordos e versões por 5 anos; conversas por 90 dias após o fim; consentimentos por 5 anos; registros de acesso por 6 meses.",
  "Seus direitos e o canal para exercê-los estão em Meus dados e direitos, com resposta em até 15 dias.",
].join("\n\n");

export default function CadastroPage() {
  return (
      <HydrationGate app="zelo">
        <CadastroConteudo />
      </HydrationGate>
  );
}

function Consentimento({
  titulo, versao, texto, rolou, marcado, onRolou, onMarcado,
}: {
  titulo: string; versao: string; texto: string; rolou: boolean; marcado: boolean;
  onRolou: () => void; onMarcado: (v: boolean) => void;
}) {
  return (
    <Card className="space-y-3">
      <CardTitle>{titulo}</CardTitle>
      <p className="text-sm text-muted-foreground">Versão {versao}</p>
      <textarea
        readOnly
        value={texto}
        aria-label={`${titulo} — resumo`}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (!rolou && el.scrollTop + el.clientHeight >= el.scrollHeight - 4) onRolou();
        }}
        className="h-40 w-full resize-none rounded-lg border border-input bg-elevated p-3 text-sm leading-relaxed focus-visible:outline-2 focus-visible:outline-ring"
      />
      <Caption>Role até o fim para habilitar o consentimento.</Caption>
      <label className="flex min-h-[44px] items-start gap-3 rounded-lg border border-border bg-surface p-3 text-sm">
        <input
          type="checkbox"
          checked={marcado}
          onChange={(e) => onMarcado(rolou ? e.target.checked : false)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--primary)]"
        />
        <span>Li este documento e concordo com o que está escrito</span>
      </label>
      {!rolou && <p className="text-sm text-muted-foreground">Disponível após rolar o documento até o fim.</p>}
    </Card>
  );
}

function CadastroConteudo() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const login = useApp((s) => s.login);

  const [tipo, setTipo] = React.useState<"pf" | "pj">("pf");
  const [passo, setPasso] = React.useState(0);
  const [erros, setErros] = React.useState<Record<string, string>>({});

  // passo 1 (pf) / passos 1 e 2 (pj) — identificação
  const [nomeCompleto, setNomeCompleto] = React.useState("");
  const [nomeExibicao, setNomeExibicao] = React.useState("");
  const [cpf, setCpf] = React.useState("");
  const [nascimento, setNascimento] = React.useState("");
  const [razaoSocial, setRazaoSocial] = React.useState("");
  const [cnpjEmpresa, setCnpjEmpresa] = React.useState("");
  const [cpfResponsavel, setCpfResponsavel] = React.useState("");
  const [nascimentoResponsavel, setNascimentoResponsavel] = React.useState("");
  // C-15/AD-54 — documento duplicado detectado na validação do passo de documento
  const [docDuplicado, setDocDuplicado] = React.useState(false);
  // contato
  const [email, setEmail] = React.useState("");
  const [telefone, setTelefone] = React.useState("");
  const [codigoEmail, setCodigoEmail] = React.useState<string | null>(null);
  const [codigoTelefone, setCodigoTelefone] = React.useState<string | null>(null);
  const [digitoEmail, setDigitoEmail] = React.useState("");
  const [digitoTelefone, setDigitoTelefone] = React.useState("");
  // cidade/UF (bairro-base é opcional e fica junto — AD-51)
  const [cidade, setCidade] = React.useState("");
  const [uf, setUf] = React.useState("");
  const [bairroBase, setBairroBase] = React.useState("");
  // senha
  const [senha, setSenha] = React.useState("");
  const [confirmaSenha, setConfirmaSenha] = React.useState("");
  // aceites
  const [rolouTermos, setRolouTermos] = React.useState(false);
  const [aceitouTermos, setAceitouTermos] = React.useState(false);
  const [rolouPriv, setRolouPriv] = React.useState(false);
  const [aceitouPriv, setAceitouPriv] = React.useState(false);

  const TOTAL = tipo === "pf" ? 6 : 7;
  const P = tipo === "pf"
    ? { ident: 1, contato: 2, cidade: 3, senha: 4, termos: 5, priv: 6 }
    : { empresa: 1, resp: 2, contato: 3, cidade: 4, senha: 5, termos: 6, priv: 7 };

  const limpar = (chave: string) =>
    setErros((e) => {
      const n = { ...e };
      delete n[chave];
      return n;
    });

  const gerarCodigo = () => String(Math.floor(100000 + Math.random() * 900000));

  // Trava anti-autocontratação: documento digitado já presente em perfil de
  // profissional → aviso explicativo; o cadastro segue normalmente.
  const docAtivo = tipo === "pf" ? normalizarDocumento(cpf) : normalizarDocumento(cpfResponsavel);
  const overlapProfissional = validarCPF(docAtivo) && db.profissionais.some((p) => p.cpf === docAtivo);

  // C-15/AD-54 — checagem antecipada de documento duplicado entre contas de
  // contratante: só roda com formato válido (C-130 é a primeira checagem).
  // Documento repetido em perfil de profissional NÃO é duplicidade — a trava
  // anti-autocontratação cuida desse caso no envio do primeiro pedido.
  const cpfDuplicadoContratante = (doc: string) =>
    validarCPF(doc) &&
    (db.contratantes.some((c) => c.cpf === doc) || db.users.some((u) => u.role === "contratante" && u.cpf === doc));
  const cnpjDuplicadoContratante = (doc: string) =>
    validarCNPJ(doc) && db.contratantes.some((c) => c.cnpjEmpresa === doc);

  const avisoAutocontratacao = (
    <WarningCard>
      Este documento também está registrado em um perfil de profissional da plataforma. O cadastro de contratante
      continua normalmente. Pela trava de autocontratação, no envio do primeiro pedido que apontar para esse perfil
      de profissional, o envio é bloqueado com um aviso explicativo — para impedir contratar serviço para si mesma
      pela conta de contratante. Nada é registrado contra a conta e o aparelho não é banido: a trava vale apenas
      para o pedido em questão.
    </WarningCard>
  );

  const validarPassoIdent = () => {
    const n: Record<string, string> = {};
    if (nomeCompleto.trim().split(/\s+/).length < 2) n.nomeCompleto = "Informe o nome completo, com nome e sobrenome.";
    if (nomeExibicao.trim().length < 2) n.nomeExibicao = "Informe o nome de exibição — é o que aparece para as profissionais nos pedidos.";
    const doc = normalizarDocumento(cpf);
    if (!validarCPF(doc)) n.cpf = "Documento com formato de CPF inválido — confira os dígitos.";
    else if (cpfDuplicadoContratante(doc)) {
      setDocDuplicado(true);
      // C-15/AD-54: um documento por conta de contratante — avanço bloqueado com oferta de recuperação.
      n.cpf = "Um documento por conta de contratante. Recupere o acesso à conta original ou informe outro documento.";
    }
    if (!nascimento) n.nascimento = "Informe a data de nascimento.";
    else if (!maiorDeDezoito(nascimento)) n.nascimento = "O ZELO é para maiores de 18 anos. Não há papel para menores — nenhum cadastro é aceito com essa data declarada.";
    setErros(n);
    return Object.keys(n).length === 0;
  };

  const validarPassoEmpresa = () => {
    const n: Record<string, string> = {};
    if (razaoSocial.trim().length < 3) n.razaoSocial = "Informe a razão social completa da empresa.";
    if (nomeExibicao.trim().length < 2) n.nomeExibicao = "Informe o nome de exibição — é o que aparece para as profissionais nos pedidos.";
    const doc = normalizarDocumento(cnpjEmpresa);
    if (!validarCNPJ(doc)) n.cnpjEmpresa = "Documento com formato de CNPJ inválido — confira os dígitos.";
    else if (cnpjDuplicadoContratante(doc)) {
      setDocDuplicado(true);
      // C-15/AD-54: um CNPJ por conta de contratante — avanço bloqueado com oferta de recuperação.
      n.cnpjEmpresa = "Um documento por conta de contratante. Recupere o acesso à conta original ou informe outro documento.";
    }
    setErros(n);
    return Object.keys(n).length === 0;
  };

  const validarPassoResp = () => {
    const n: Record<string, string> = {};
    const doc = normalizarDocumento(cpfResponsavel);
    if (!validarCPF(doc)) n.cpfResponsavel = "Documento com formato de CPF inválido — confira os dígitos do responsável legal.";
    else if (cpfDuplicadoContratante(doc)) {
      setDocDuplicado(true);
      // C-15/AD-54: um documento por conta de contratante — avanço bloqueado com oferta de recuperação.
      n.cpfResponsavel = "Um documento por conta de contratante. Recupere o acesso à conta original ou informe outro documento.";
    }
    if (!nascimentoResponsavel) n.nascimentoResponsavel = "Informe a data de nascimento do responsável legal.";
    else if (!maiorDeDezoito(nascimentoResponsavel)) n.nascimentoResponsavel = "O ZELO é para maiores de 18 anos. Não há papel para menores — nenhum cadastro é aceito com essa data declarada.";
    setErros(n);
    return Object.keys(n).length === 0;
  };

  const validarPassoContato = () => {
    const n: Record<string, string> = {};
    if (!validarEmail(email)) n.email = "Informe um e-mail válido.";
    if (codigoEmail && digitoEmail !== codigoEmail) n.digitoEmail = "Código diferente do enviado. Confira ou reenvie.";
    if (onlyDigits(telefone).length < 10) n.telefone = "Informe telefone com DDD.";
    if (codigoTelefone && digitoTelefone !== codigoTelefone) n.digitoTelefone = "Código diferente do enviado. Confira ou reenvie.";
    setErros(n);
    return Object.keys(n).length === 0;
  };

  const validarPassoCidade = () => {
    const n: Record<string, string> = {};
    if (!cidade.trim()) n.cidade = "Informe a cidade.";
    if (!uf) n.uf = "Selecione a UF.";
    setErros(n);
    return Object.keys(n).length === 0;
  };

  const validarPassoSenha = () => {
    const n: Record<string, string> = {};
    if (senha.length < 8) n.senha = "A senha precisa de ao menos 8 caracteres.";
    if (senha !== confirmaSenha) n.confirmaSenha = "As duas senhas digitadas não coincidem.";
    setErros(n);
    return Object.keys(n).length === 0;
  };

  const concluir = () => {
    const id = uid("con");
    const docPf = normalizarDocumento(cpf);
    const docResp = normalizarDocumento(cpfResponsavel);
    const base = {
      id,
      role: "contratante" as const,
      nomeCompleto: tipo === "pj" ? razaoSocial.trim() : nomeCompleto.trim(),
      nomeExibicao: nomeExibicao.trim(),
      email: email.trim().toLowerCase(),
      emailConfirmado: true,
      telefone,
      telefoneConfirmado: true,
      cpf: tipo === "pj" ? docResp : docPf,
      nascimento: tipo === "pj" ? nascimentoResponsavel : nascimento,
      cidade: cidade.trim(),
      uf,
      bairroBase: bairroBase.trim() || undefined,
      senha,
      termos: { zelo: VERSAO_TERMOS, privacidade_zelo: VERSAO_PRIV },
      criadoEm: nowISO(),
      origemCadastro: "busca" as const,
      canalEntrada: "busca" as const,
      tipoPessoa: tipo,
    };
    add("users", base);
    add("contratantes", {
      ...base,
      ...(tipo === "pj"
        ? { razaoSocial: razaoSocial.trim(), cnpjEmpresa: normalizarDocumento(cnpjEmpresa), cpfResponsavel: docResp, nascimentoResponsavel }
        : {}),
      formaPagamentoHabitual: "",
      insumosPref: "contratante" as const,
      convivenciaCriancaIdoso: false,
    });
    login(id, "contratante", "zelo");
    toast.sucesso("Conta criada. Agora você pode cadastrar imóveis e montar o primeiro pedido.");
    router.replace("/zelo/buscar");
  };

  const avancar = () => {
    if (passo === 0) {
      setPasso(1);
      rolarTopoSuave();
      return;
    }
    let ok = true;
    if (tipo === "pf" && passo === 1) ok = validarPassoIdent();
    if (tipo === "pj" && passo === 1) ok = validarPassoEmpresa();
    if (tipo === "pj" && passo === 2) ok = validarPassoResp();
    if (passo === P.contato) ok = validarPassoContato();
    if (passo === P.cidade) ok = validarPassoCidade();
    if (passo === P.senha) ok = validarPassoSenha();
    if (passo === P.termos && !aceitouTermos) { toast.erro("Confirme o aceite dos Termos para continuar."); ok = false; }
    if (passo === P.priv && !aceitouPriv) { toast.erro("Confirme o aceite da Privacidade para concluir."); ok = false; }
    if (!ok) return;
    if (passo < TOTAL) {
      setPasso(passo + 1);
      rolarTopoSuave();
      return;
    }
    concluir();
  };

  const voltar = () => {
    setErros({});
    setDocDuplicado(false);
    setPasso(Math.max(0, passo - 1));
  };

  const trocarTipo = (v: "pf" | "pj") => {
    setTipo(v);
    setErros({});
    setDocDuplicado(false);
    setPasso(0);
    setRolouTermos(false);
    setAceitouTermos(false);
    setRolouPriv(false);
    setAceitouPriv(false);
  };

  const cartaoDocDuplicado = (
    <Card className="space-y-3" highlight="amber">
      <CardTitle>Já existe conta com este documento</CardTitle>
      <p className="text-sm">
        Um documento por conta de contratante. Para retomar a conta original, recupere o acesso pelo e-mail
        confirmado dela — o link de recuperação chega em minutos e vale por {K.linkValidadeMin} minutos.
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href="/zelo/recuperar">
          <Button>Recuperar a conta original</Button>
        </Link>
        <Button variant="tertiary" onClick={() => setDocDuplicado(false)}>Usar outro documento</Button>
      </div>
    </Card>
  );

  const forca = forcaSenha(senha);
  const linkRecuperar = K.linkValidadeMin;

  return (
    <main className="min-h-dvh bg-background px-4 py-8">
      <div className="mx-auto max-w-xl space-y-5">
        <div className="space-y-1 text-center">
          <p className="font-heading text-2xl font-bold text-primary">ZELO</p>
          <ScreenTitle>Criar conta de contratante</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            Pessoa física em seis passos; pessoa jurídica em sete. Ao concluir, você já pode cadastrar imóveis e
            montar pedidos para as profissionais que escolher.
          </Caption>
        </div>

        {passo === 0 ? (
          <Card className="space-y-4">
            <CardTitle>Quem vai usar a conta</CardTitle>
            <Segmented
              value={tipo}
              onChange={trocarTipo}
              options={[
                { value: "pf", label: "Pessoa física" },
                { value: "pj", label: "Pessoa jurídica" },
              ]}
            />
            {tipo === "pf" ? (
              <p className="text-sm text-muted-foreground">
                Conta em nome da pessoa física: nome completo, documento com formato de CPF validado, nascimento para
                conferir maioridade, contatos confirmados por código, cidade, UF e bairro-base opcional. Seis passos.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Conta em nome da empresa: razão social, CNPJ com formato validado e dados do responsável legal, com
                documento e nascimento para conferir maioridade. Sete passos.
              </p>
            )}
            <Button onClick={avancar} className="w-full">Começar cadastro</Button>
            <Caption>Você pode voltar e trocar o tipo de conta antes de concluir; os campos comuns permanecem preenchidos.</Caption>
          </Card>
        ) : (
          <WizardProgress passo={passo} total={TOTAL} />
        )}

        {passo === 1 && tipo === "pf" && (
          <Card className="space-y-4">
            <CardTitle>Identificação</CardTitle>
            {docDuplicado && cartaoDocDuplicado}
            <Field label="Nome completo" required error={erros.nomeCompleto} help="Como consta no seu documento de identificação.">
              <Input value={nomeCompleto} onChange={(e) => { setNomeCompleto(e.target.value); limpar("nomeCompleto"); }} autoComplete="name" />
            </Field>
            <Field label="Nome de exibição" required error={erros.nomeExibicao} help="É o nome que as profissionais veem nos pedidos.">
              <Input value={nomeExibicao} onChange={(e) => { setNomeExibicao(e.target.value); limpar("nomeExibicao"); }} />
            </Field>
            <Field label="CPF" required error={erros.cpf} help="Aceitamos o padrão numérico vigente. A validação é matemática, feita aqui mesmo — sem consulta a base externa.">
              <Input value={cpf} onChange={(e) => { setCpf(maskCPF(e.target.value)); limpar("cpf"); setDocDuplicado(false); }} inputMode="numeric" placeholder="000.000.000-00" />
            </Field>
            <Field label="Data de nascimento" required error={erros.nascimento}>
              <Input type="date" value={nascimento} onChange={(e) => { setNascimento(e.target.value); limpar("nascimento"); }} />
            </Field>
            {!erros.nascimento && maiorDeDezoito(nascimento) && (
              <FixedNotice>Maioridade confirmada pela data declarada.</FixedNotice>
            )}
            {overlapProfissional && avisoAutocontratacao}
          </Card>
        )}

        {passo === 1 && tipo === "pj" && (
          <Card className="space-y-4">
            <CardTitle>Identificação da empresa</CardTitle>
            {docDuplicado && cartaoDocDuplicado}
            <Field label="Razão social" required error={erros.razaoSocial} help="O nome completo da empresa, como consta no CNPJ.">
              <Input value={razaoSocial} onChange={(e) => { setRazaoSocial(e.target.value); limpar("razaoSocial"); }} />
            </Field>
            <Field label="Nome de exibição" required error={erros.nomeExibicao} help="É o nome que as profissionais veem nos pedidos.">
              <Input value={nomeExibicao} onChange={(e) => { setNomeExibicao(e.target.value); limpar("nomeExibicao"); }} />
            </Field>
            <Field label="CNPJ da empresa" required error={erros.cnpjEmpresa} help="A validação é matemática, feita aqui mesmo — sem consulta a base externa.">
              <Input value={cnpjEmpresa} onChange={(e) => { setCnpjEmpresa(maskCNPJ(e.target.value)); limpar("cnpjEmpresa"); setDocDuplicado(false); }} inputMode="numeric" placeholder="00.000.000/0000-00" />
            </Field>
          </Card>
        )}

        {passo === 2 && tipo === "pj" && (
          <Card className="space-y-4">
            <CardTitle>Responsável legal</CardTitle>
            {docDuplicado && cartaoDocDuplicado}
            <p className="text-sm text-muted-foreground">
              A conta pertence à empresa; o responsável legal declara o próprio documento e a data de nascimento para
              conferir maioridade.
            </p>
            <Field label="CPF do responsável legal" required error={erros.cpfResponsavel} help="A validação é matemática, feita aqui mesmo — sem consulta a base externa.">
              <Input value={cpfResponsavel} onChange={(e) => { setCpfResponsavel(maskCPF(e.target.value)); limpar("cpfResponsavel"); setDocDuplicado(false); }} inputMode="numeric" placeholder="000.000.000-00" />
            </Field>
            <Field label="Data de nascimento do responsável legal" required error={erros.nascimentoResponsavel}>
              <Input type="date" value={nascimentoResponsavel} onChange={(e) => { setNascimentoResponsavel(e.target.value); limpar("nascimentoResponsavel"); }} />
            </Field>
            {!erros.nascimentoResponsavel && maiorDeDezoito(nascimentoResponsavel) && (
              <FixedNotice>Maioridade do responsável confirmada pela data declarada.</FixedNotice>
            )}
            {overlapProfissional && avisoAutocontratacao}
          </Card>
        )}

        {passo === P.contato && (
          <Card className="space-y-4">
            <CardTitle>Contatos e confirmação</CardTitle>
            <Field label="E-mail" required error={erros.email}>
              <Input type="email" value={email} onChange={(e) => { setEmail(e.target.value); limpar("email"); }} autoComplete="email" />
            </Field>
            {codigoEmail === null ? (
              <Button variant="secondary" onClick={() => { const c = gerarCodigo(); setCodigoEmail(c); setDigitoEmail(""); toast.info("Código de e-mail gerado para demonstração."); }}>
                Enviar código ao e-mail
              </Button>
            ) : (
              <div className="space-y-2">
                <FixedNotice tone="warning">
                  Código de demonstração para o e-mail: <span className="font-heading text-base font-bold">{codigoEmail}</span>. Em produção, ele chegaria apenas no e-mail informado.
                </FixedNotice>
                <Field label="Código recebido (6 dígitos)" required error={erros.digitoEmail}>
                  <Input value={digitoEmail} onChange={(e) => { setDigitoEmail(onlyDigits(e.target.value).slice(0, 6)); limpar("digitoEmail"); }} inputMode="numeric" />
                </Field>
                <Button variant="tertiary" onClick={() => { const c = gerarCodigo(); setCodigoEmail(c); setDigitoEmail(""); toast.info("Novo código gerado. O anterior deixou de valer."); }}>
                  Reenviar código · trocar contato
                </Button>
              </div>
            )}
            <Field label="Telefone com DDD" required error={erros.telefone}>
              <Input value={telefone} onChange={(e) => { setTelefone(maskTelefone(e.target.value)); limpar("telefone"); }} inputMode="tel" placeholder="(11) 90000-0000" />
            </Field>
            {codigoTelefone === null ? (
              <Button variant="secondary" disabled={!telefone} onClick={() => { const c = gerarCodigo(); setCodigoTelefone(c); setDigitoTelefone(""); toast.info("Código de telefone gerado para demonstração."); }}>
                Enviar código ao telefone
              </Button>
            ) : (
              <div className="space-y-2">
                <FixedNotice tone="warning">
                  Código de demonstração para o telefone: <span className="font-heading text-base font-bold">{codigoTelefone}</span>.
                </FixedNotice>
                <Field label="Código recebido (6 dígitos)" required error={erros.digitoTelefone}>
                  <Input value={digitoTelefone} onChange={(e) => { setDigitoTelefone(onlyDigits(e.target.value).slice(0, 6)); limpar("digitoTelefone"); }} inputMode="numeric" />
                </Field>
                <Button variant="tertiary" onClick={() => { const c = gerarCodigo(); setCodigoTelefone(c); setDigitoTelefone(""); toast.info("Novo código gerado. O anterior deixou de valer."); }}>
                  Reenviar código · trocar contato
                </Button>
              </div>
            )}
            <Caption>E-mail e telefone são confirmados por código no cadastro inicial — os dois são obrigatórios.</Caption>
          </Card>
        )}

        {passo === P.cidade && (
          <Card className="space-y-4">
            <CardTitle>Cidade e UF</CardTitle>
            <Field label="Cidade" required error={erros.cidade}>
              <Input value={cidade} onChange={(e) => { setCidade(e.target.value); limpar("cidade"); }} />
            </Field>
            <Field label="UF" required error={erros.uf}>
              <Select value={uf} onChange={(e) => { setUf(e.target.value); limpar("uf"); }} placeholder="Selecione" options={UFS.map((x) => ({ value: x, label: x }))} />
            </Field>
            <Field label="Bairro-base (opcional)" help="Referência da região onde você costuma contratar — cada imóvel tem o próprio bairro no cadastro do imóvel. Pode ficar em branco aqui.">
              <Input value={bairroBase} onChange={(e) => { setBairroBase(e.target.value); limpar("bairroBase"); }} />
            </Field>
            <Caption>A cidade e a UF ficam na conta; você pode alterá-las depois em Cidade e UF, com confirmação por e-mail.</Caption>
          </Card>
        )}

        {passo === P.senha && (
          <Card className="space-y-4">
            <CardTitle>Senha</CardTitle>
            <Field label="Senha" required error={erros.senha} help={`Força da senha: ${forca.texto}.`}>
              <Input type="password" value={senha} onChange={(e) => { setSenha(e.target.value); limpar("senha"); }} autoComplete="new-password" />
            </Field>
            <Field label="Repetir a senha" required error={erros.confirmaSenha}>
              <Input type="password" value={confirmaSenha} onChange={(e) => { setConfirmaSenha(e.target.value); limpar("confirmaSenha"); }} autoComplete="new-password" />
            </Field>
            <Caption>Guarde a senha com cuidado. A recuperação acontece pelo e-mail confirmado da conta, com link válido por {linkRecuperar} minutos.</Caption>
          </Card>
        )}

        {passo === P.termos && (
          <>
            <Consentimento
              titulo="Termos de Uso — ZELO"
              versao={VERSAO_TERMOS}
              texto={RESUMO_TERMOS}
              rolou={rolouTermos}
              marcado={aceitouTermos}
              onRolou={() => setRolouTermos(true)}
              onMarcado={setAceitouTermos}
            />
            <Caption>
              Texto integral vigente em{" "}
              <Link href="/publica/termos" className="font-semibold text-primary-texto underline">Termos de Uso públicos — aba ZELO</Link>.
            </Caption>
          </>
        )}

        {passo === P.priv && (
          <Consentimento
            titulo="Aviso de Privacidade — ZELO"
            versao={VERSAO_PRIV}
            texto={RESUMO_PRIV}
            rolou={rolouPriv}
            marcado={aceitouPriv}
            onRolou={() => setRolouPriv(true)}
            onMarcado={setAceitouPriv}
          />
        )}

        {passo > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="tertiary" onClick={voltar}>{passo === 1 ? "Trocar tipo de conta" : "Voltar"}</Button>
            <Button onClick={avancar}>
              {passo === TOTAL ? "Criar conta e entrar no ZELO" : "Continuar"}
            </Button>
          </div>
        )}

        <Caption>
          Ao criar a conta você concorda com os dois documentos nas versões indicadas, cada um com registro próprio de
          aceite. O texto integral está nas páginas públicas de{" "}
          <Link href="/publica/termos" className="font-semibold text-primary-texto underline">Termos de Uso (aba ZELO)</Link> e de Privacidade.
        </Caption>
      </div>
    </main>
  );
}
