"use client";

// C-06 — Cadastro de profissional em 8 passos (WizardProgress): identificação,
// documento+nascimento, contatos com códigos, cidade/UF+bairro-base, foto de rosto
// obrigatória, senha, Termos e Privacidade. Publicação imediata ao concluir.
// C-14 bloqueia menor de 18 anos; C-15 oferece recuperação da conta original em CPF duplicado.
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Providers, HydrationGate } from "@/components/shell";
import {
  ScreenTitle,
  Button, Card, CardTitle, Caption, Field, Input, Select, WizardProgress,
  ToggleDeclaracao, FixedNotice, Avatar, toast,
} from "@/components/kit";
import { useApp } from "@/lib/store";
import { K } from "@/lib/constants";
import { UFS } from "../_components/ufs-local";
import type { Profissional } from "@/lib/types";
import {
  forcaSenha, maiorDeDezoito, maskCPF, maskTelefone, normalizarDocumento,
  nowISO, onlyDigits, rolarTopoSuave, uid, validarCPF, validarEmail,
} from "@/lib/utils";

const VERSAO_TERMOS = "v2.1-2026-11-01";
const VERSAO_PRIV = "v2.1-2026-11-01";

const RESUMO_TERMOS = [
  "A ALIADA é software de agenda, orçamentos e divulgação. Não define preço, não custodia valores e não garante resultado.",
  "Sem vínculo de trabalho com a plataforma: você define janelas, clientes e o que aceita fazer.",
  "Serviços, limites e experiência são autodeclarações suas, publicadas com rótulo factual.",
  "O link público serve para receber pedidos; não é para contratar serviço para si mesma.",
  "Exclusão de conta é autoatendimento; registros com prazo legal permanecem guardados.",
].join("\n\n");

const RESUMO_PRIV = [
  "Coletamos no cadastro: nome, documento com formato validado, nascimento (maioridade), contatos confirmados por código, cidade/UF, bairro-base opcional, foto de rosto e senha.",
  "Nunca coletamos: credenciais de acesso a imóveis, fotos de imóveis, dados de acompanhantes, dados de saúde e dados de terceiros não usuários.",
  "Retenção resumida: acordos e versões por 5 anos; conversas por 90 dias após o fim; consentimentos por 5 anos; registros de acesso por 6 meses.",
  "Seus direitos e o canal para exercê-los estão em Meus dados e direitos, com resposta em até 15 dias.",
  "Encarregado de dados com canal e prazo informados na página pública própria.",
].join("\n\n");

const TOTAL_PASSOS = 8;

export default function CadastroPage() {
  return (
    <Providers>
      <HydrationGate app="aliada">
        <CadastroConteudo />
      </HydrationGate>
    </Providers>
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
      <ToggleDeclaracao
        checked={marcado}
        onChange={(v) => (rolou ? onMarcado(v) : onMarcado(false))}
        titulo="Li este documento e concordo com o que está escrito"
        texto={rolou ? undefined : "Disponível após rolar o documento até o fim."}
      />
    </Card>
  );
}

function CadastroConteudo() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const login = useApp((s) => s.login);

  const [passo, setPasso] = React.useState(1);
  const [erros, setErros] = React.useState<Record<string, string>>({});

  // passo 1 — identificação
  const [nomeCompleto, setNomeCompleto] = React.useState("");
  const [nomeExibicao, setNomeExibicao] = React.useState("");
  // passo 2 — documento + nascimento
  const [cpf, setCpf] = React.useState("");
  const [nascimento, setNascimento] = React.useState("");
  const [cpfDuplicado, setCpfDuplicado] = React.useState(false);
  // passo 3 — contatos
  const [email, setEmail] = React.useState("");
  const [telefone, setTelefone] = React.useState("");
  const [codigoEmail, setCodigoEmail] = React.useState<string | null>(null);
  const [codigoTelefone, setCodigoTelefone] = React.useState<string | null>(null);
  const [digitoEmail, setDigitoEmail] = React.useState("");
  const [digitoTelefone, setDigitoTelefone] = React.useState("");
  // passo 4 — cidade
  const [cidade, setCidade] = React.useState("");
  const [uf, setUf] = React.useState("");
  const [bairroBase, setBairroBase] = React.useState("");
  // passo 5 — foto
  const [fotoNome, setFotoNome] = React.useState("");
  const [fotoEnviada, setFotoEnviada] = React.useState(false);
  // passo 6 — senha
  const [senha, setSenha] = React.useState("");
  const [confirmaSenha, setConfirmaSenha] = React.useState("");
  // passos 7 e 8 — aceite
  const [rolouTermos, setRolouTermos] = React.useState(false);
  const [aceitouTermos, setAceitouTermos] = React.useState(false);
  const [rolouPriv, setRolouPriv] = React.useState(false);
  const [aceitouPriv, setAceitouPriv] = React.useState(false);

  const limpar = (chave: string) =>
    setErros((e) => {
      const n = { ...e };
      delete n[chave];
      return n;
    });

  const gerarCodigo = () => String(Math.floor(100000 + Math.random() * 900000));

  const validarPasso1 = () => {
    const n: Record<string, string> = {};
    if (nomeCompleto.trim().split(/\s+/).length < 2) n.nomeCompleto = "Informe o nome completo, com nome e sobrenome.";
    if (nomeExibicao.trim().length < 2) n.nomeExibicao = "Informe o nome de exibição — é o que aparece na busca.";
    setErros(n);
    return Object.keys(n).length === 0;
  };

  const validarPasso2 = () => {
    const n: Record<string, string> = {};
    const doc = normalizarDocumento(cpf);
    const duplicado = db.profissionais.some((p) => p.cpf === doc) || db.users.some((u) => u.cpf === doc);
    if (!validarCPF(doc)) n.cpf = "Documento com formato de CPF inválido — confira os dígitos.";
    else if (duplicado) {
      setCpfDuplicado(true);
      // Um documento por conta profissional: o avanço fica bloqueado com a oferta de recuperação (C-15).
      n.cpf = "Um documento por conta de profissional. Recupere o acesso à conta original ou informe outro documento.";
    }
    if (!nascimento) n.nascimento = "Informe a data de nascimento.";
    else if (!maiorDeDezoito(nascimento)) n.nascimento = "A ALIADA é para maiores de 18 anos. Não há papel para menores — nenhum cadastro é aceito com essa data declarada.";
    setErros(n);
    return Object.keys(n).length === 0;
  };

  const validarPasso3 = () => {
    const n: Record<string, string> = {};
    if (!validarEmail(email)) n.email = "Informe um e-mail válido.";
    if (codigoEmail && digitoEmail !== codigoEmail) n.digitoEmail = "Código diferente do enviado. Confira ou reenvie.";
    if (onlyDigits(telefone).length < 10) n.telefone = "Informe telefone com DDD.";
    if (codigoTelefone && digitoTelefone !== codigoTelefone) n.digitoTelefone = "Código diferente do enviado. Confira ou reenvie.";
    setErros(n);
    return Object.keys(n).length === 0;
  };

  const validarPasso4 = () => {
    const n: Record<string, string> = {};
    if (!cidade.trim()) n.cidade = "Informe a cidade.";
    if (!uf) n.uf = "Selecione a UF.";
    setErros(n);
    return Object.keys(n).length === 0;
  };

  const validarPasso5 = () => {
    if (!fotoEnviada) {
      setErros({ foto: "A foto de rosto é obrigatória: ela aparece na busca e na prévia do seu link." });
      return false;
    }
    limpar("foto");
    return true;
  };

  const validarPasso6 = () => {
    const n: Record<string, string> = {};
    if (senha.length < 8) n.senha = "A senha precisa de ao menos 8 caracteres.";
    if (senha !== confirmaSenha) n.confirmaSenha = "As duas senhas digitadas não coincidem.";
    setErros(n);
    return Object.keys(n).length === 0;
  };

  const concluir = () => {
    const id = uid("pro");
    const doc = normalizarDocumento(cpf);
    const base = {
      id,
      role: "profissional" as const,
      nomeCompleto: nomeCompleto.trim(),
      nomeExibicao: nomeExibicao.trim(),
      email: email.trim().toLowerCase(),
      emailConfirmado: true,
      telefone,
      telefoneConfirmado: true,
      cpf: doc,
      nascimento,
      cidade: cidade.trim(),
      uf,
      senha,
      termos: { aliada: VERSAO_TERMOS, privacidade_aliada: VERSAO_PRIV },
      criadoEm: nowISO(),
      origemCadastro: "busca" as const,
      canalEntrada: "busca" as const,
      bairroBase: bairroBase.trim() || undefined,
    };
    add("users", base);
    const pro: Profissional = {
      ...base,
      descricao: "",
      experiencia: 0,
      servicos: {},
      capacidades: { D1: false, D2: false, D3: false, D4: false },
      limites: { areaMax: 120, banheirosMax: 2, quartosMax: 3, andarMax: 2, alturaMax: 2, pesoMaxItem: 30, escadasIngremes: false, madeira: false },
      insumos: { fornecimento: "contratante", produtosNaoUsados: [], equipamentosPossui: [] },
      animais: "livre",
      condominioRegra: false,
      vagaExigida: false,
      veiculoProprio: false,
      tiposPiso: [],
      area: { raio: 10, regioesExcluidas: [], deslocamento: "faixa" },
      agenda: { grade: [], antecedenciaMinima: K.antecedenciaMinimaHoras, limiteServicosDia: 1, diasBloqueados: [], excecoes: [] },
      faixas: [],
      pagamento: { meios: [], chave: "", observacoes: "", aceitaNegociar: true },
      politicaCancelamento: "",
      referenciasCount: 0,
      conferencia: "nao_conferida",
      nivel: 1,
      oculto: false,
      clientesAtendidos: 0,
      avaliacoesCount: 0,
      plano: { id: "livre", emExperiencia: false, status: "ativa", primeiraCobrancaConfirmada: false },
      notificacoesPrefs: {},
      fotoRosto: fotoEnviada ? `simulada://${encodeURIComponent(fotoNome)}` : undefined,
    };
    add("profissionais", { ...pro, bairroBase: bairroBase.trim() || undefined });
    login(id, "profissional", "aliada");
    toast.sucesso("Conta criada. Seu perfil já aparece na busca do ZELO com rótulo factual de cadastro básico validado.");
    router.replace("/aliada/hoje");
  };

  const avancar = () => {
    let ok = true;
    if (passo === 1) ok = validarPasso1();
    if (passo === 2) ok = validarPasso2();
    if (passo === 3) ok = validarPasso3();
    if (passo === 4) ok = validarPasso4();
    if (passo === 5) ok = validarPasso5();
    if (passo === 6) ok = validarPasso6();
    if (passo === 7 && !aceitouTermos) { toast.erro("Confirme o aceite dos Termos para continuar."); ok = false; }
    if (passo === 8 && !aceitouPriv) { toast.erro("Confirme o aceite da Privacidade para concluir."); ok = false; }
    if (!ok) return;
    if (passo < TOTAL_PASSOS) {
      setPasso(passo + 1);
      rolarTopoSuave();
      return;
    }
    concluir();
  };

  const forca = forcaSenha(senha);

  return (
    <main className="min-h-dvh bg-background px-4 py-8">
      <div className="mx-auto max-w-xl space-y-5">
        <div className="space-y-1 text-center">
          <p className="font-heading text-2xl font-bold text-primary">ALIADA</p>
          <ScreenTitle>Criar conta de profissional</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            Oito passos. Ao concluir, seu perfil é publicado no Nível 1, com rótulo factual — sem envio de documento oficial.
          </Caption>
        </div>

        <WizardProgress passo={passo} total={TOTAL_PASSOS} />

        {passo === 1 && (
          <Card className="space-y-4">
            <CardTitle>Identificação</CardTitle>
            <Field label="Nome completo" required error={erros.nomeCompleto} help="Como consta no seu documento de identificação.">
              <Input value={nomeCompleto} onChange={(e) => { setNomeCompleto(e.target.value); limpar("nomeCompleto"); }} autoComplete="name" />
            </Field>
            <Field label="Nome de exibição" required error={erros.nomeExibicao} help="É o nome que contratantes veem na busca e no seu link.">
              <Input value={nomeExibicao} onChange={(e) => { setNomeExibicao(e.target.value); limpar("nomeExibicao"); }} />
            </Field>
          </Card>
        )}

        {passo === 2 && (
          <Card className="space-y-4">
            <CardTitle>Documento e nascimento</CardTitle>
            {cpfDuplicado && (
              <Card className="space-y-3" highlight="amber">
                <CardTitle>Já existe conta com este documento</CardTitle>
                <p className="text-sm">
                  Um documento por conta de profissional. Para retomar a conta original, recupere o acesso pelo e-mail
                  confirmado dela — o link de recuperação chega em minutos e vale por {K.linkValidadeMin} minutos.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link href="/aliada/recuperar">
                    <Button>Recuperar a conta original</Button>
                  </Link>
                  <Button variant="tertiary" onClick={() => setCpfDuplicado(false)}>Usar outro documento</Button>
                </div>
              </Card>
            )}
            <Field label="CPF" required error={erros.cpf} help="Aceitamos o padrão numérico vigente. A validação é matemática, feita aqui mesmo — sem consulta a base externa.">
              <Input value={cpf} onChange={(e) => { setCpf(maskCPF(e.target.value)); limpar("cpf"); setCpfDuplicado(false); }} inputMode="numeric" placeholder="000.000.000-00" />
            </Field>
            <Field label="Data de nascimento" required error={erros.nascimento}>
              <Input type="date" value={nascimento} onChange={(e) => { setNascimento(e.target.value); limpar("nascimento"); }} />
            </Field>
            {!erros.nascimento && maiorDeDezoito(nascimento) && (
              <FixedNotice>Maioridade confirmada pela data declarada.</FixedNotice>
            )}
          </Card>
        )}

        {passo === 3 && (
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

        {passo === 4 && (
          <Card className="space-y-4">
            <CardTitle>Cidade, UF e bairro-base</CardTitle>
            <Field label="Cidade" required error={erros.cidade}>
              <Input value={cidade} onChange={(e) => { setCidade(e.target.value); limpar("cidade"); }} />
            </Field>
            <Field label="UF" required error={erros.uf}>
              <Select value={uf} onChange={(e) => { setUf(e.target.value); limpar("uf"); }} placeholder="Selecione" options={UFS.map((x) => ({ value: x, label: x }))} />
            </Field>
            <Field label="Bairro-base (opcional)" help="Referência inicial da distância nos resultados. O raio você define depois, no perfil; pode ficar em branco aqui.">
              <Input value={bairroBase} onChange={(e) => { setBairroBase(e.target.value); limpar("bairroBase"); }} />
            </Field>
          </Card>
        )}

        {passo === 5 && (
          <Card className="space-y-4">
            <CardTitle>Foto de rosto</CardTitle>
            <p className="text-sm text-muted-foreground">
              Obrigatória para profissionais: aparece na busca e na prévia de compartilhamento do seu link.
            </p>
            <div className="flex items-center gap-4">
              <Avatar nome={nomeExibicao || "Profissional"} size={72} />
              <div className="text-sm text-muted-foreground">
                {fotoEnviada ? "Foto registrada nesta demonstração." : "Nenhuma foto registrada ainda."}
              </div>
            </div>
            <Field label="Selecionar foto de rosto" required error={erros.foto}>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setFotoNome(f.name);
                  setFotoEnviada(true);
                  limpar("foto");
                  toast.sucesso("Foto registrada (demonstração: o arquivo não é enviado nem hospedado).");
                }}
                className="block w-full rounded-lg border border-input bg-elevated p-2.5 text-sm"
              />
            </Field>
            <FixedNotice>Nada é enviado a nenhum servidor nesta demonstração: registramos apenas que a foto foi escolhida.</FixedNotice>
          </Card>
        )}

        {passo === 6 && (
          <Card className="space-y-4">
            <CardTitle>Senha</CardTitle>
            <Field label="Senha" required error={erros.senha} help={`Força da senha: ${forca.texto}.`}>
              <Input type="password" value={senha} onChange={(e) => { setSenha(e.target.value); limpar("senha"); }} autoComplete="new-password" />
            </Field>
            <Field label="Repetir a senha" required error={erros.confirmaSenha}>
              <Input type="password" value={confirmaSenha} onChange={(e) => { setConfirmaSenha(e.target.value); limpar("confirmaSenha"); }} autoComplete="new-password" />
            </Field>
            <Caption>Guarde a senha com cuidado. A recuperação acontece pelo e-mail confirmado da conta, com link válido por {K.linkValidadeMin} minutos.</Caption>
          </Card>
        )}

        {passo === 7 && (
          <Consentimento
            titulo="Termos de Uso — ALIADA"
            versao={VERSAO_TERMOS}
            texto={RESUMO_TERMOS}
            rolou={rolouTermos}
            marcado={aceitouTermos}
            onRolou={() => setRolouTermos(true)}
            onMarcado={setAceitouTermos}
          />
        )}

        {passo === 8 && (
          <Consentimento
            titulo="Aviso de Privacidade — ALIADA"
            versao={VERSAO_PRIV}
            texto={RESUMO_PRIV}
            rolou={rolouPriv}
            marcado={aceitouPriv}
            onRolou={() => setRolouPriv(true)}
            onMarcado={setAceitouPriv}
          />
        )}

        <div className="flex flex-wrap items-center gap-2">
          {passo > 1 && (
            <Button variant="tertiary" onClick={() => setPasso(passo - 1)}>Voltar</Button>
          )}
          <Button onClick={avancar}>
            {passo === TOTAL_PASSOS ? "Criar conta e publicar perfil" : "Continuar"}
          </Button>
        </div>

        {passo === 2 && !cpfDuplicado && !erros.cpf && (
          <FixedNotice>
            Esta tela não pede documento oficial com foto nem consulta órgãos externos. O formato do documento é
            validado por cálculo, aqui mesmo, e o resultado segue com a conta.
          </FixedNotice>
        )}

        <Caption>
          Ao criar a conta você concorda com os dois documentos nas versões indicadas, cada um com registro próprio de
          aceite. O texto integral está nas páginas públicas de Termos e de Privacidade.
        </Caption>
      </div>
    </main>
  );
}
