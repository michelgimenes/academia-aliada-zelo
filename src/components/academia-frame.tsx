"use client";

// AcademiaFrame — exibe o motor da Academia (public/academia) dentro da ALIADA
// como página integrada ([2.21.0]/AD-56): a moldura interna ocupa toda a página,
// sem borda nem caixa — o curso é a página. Comunicação exclusivamente por
// postMessage, mesma origem:
// - ALIADA → Academia: configuração (usuária, módulos liberados, tema, destinos),
//   atualizações de tema ("aliada-academia-tema") e a resposta dos certificados
//   ("aliada-academia-certificado-registrado" — [2.26.0]/C161);
// - Academia → ALIADA: "aliada-academia-pronta" (reenvio de configuração à prova
//   de corrida), "aliada-academia-navegar" (voltar à gestão / ver planos),
//   "aliada-academia-tema-pedido" ([2.25.0]/C156 — botão de tema do cabeçalho do
//   curso), "aliada-academia-certificado-solicitar" e "-consulta" ([2.26.0]/C161
//   — emissão e consulta pela API CRUD) e "aliada-academia-certificado-pdf"
//   (abre a página formal do certificado em nova aba).
// O quadro não roda lógica da Academia — apenas abre e passa as instruções.
import * as React from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { emitirCertificado, listarCertificados, type CertPublico } from "@/lib/certificado";

export type PropsAcademiaFrame = {
  usuarioId: string;
  usuarioNome: string;
  usuarioNomeCompleto: string;
  usuarioCpf: string;
  modulosLiberados: number[];
};

// [2.25.0]/C158 — resumo do aproveitamento enviado pelo curso na solicitação.
// O CÓDIGO não vem do navegador: nasce no servidor, na API CRUD ([2.26.0]/C161).
export type CertDoCurso = {
  nomeCompleto?: string;
  cpf?: string;
  curso?: string;
  media: number;
  pctAcertos: number;
  dataConclusao: string;
};

export function AcademiaFrame({ usuarioId, usuarioNome, usuarioNomeCompleto, usuarioCpf, modulosLiberados }: PropsAcademiaFrame) {
  const router = useRouter();
  const refIframe = React.useRef<HTMLIFrameElement | null>(null);
  // Trava de emissão: solicitações repetidas na mesma sessão não reabrem a via.
  const emitindoRef = React.useRef(false);

  const temaAtual = () =>
    document.documentElement.classList.contains("dark") ? "escuro" : "claro";

  const enviarConfig = React.useCallback(() => {
    const janela = refIframe.current?.contentWindow;
    if (!janela) return;
    janela.postMessage(
      {
        tipo: "aliada-academia-config",
        origem: "aliada",
        usuario: { id: usuarioId, nome: usuarioNome, nomeCompleto: usuarioNomeCompleto, cpf: usuarioCpf },
        modulosLiberados,
        tema: temaAtual(),
        urlAliada: "/aliada/hoje",
        urlPlanos: "/aliada/assinatura",
      },
      window.location.origin,
    );
  }, [usuarioId, usuarioNome, usuarioNomeCompleto, usuarioCpf, modulosLiberados]);

  const enviarTema = React.useCallback(() => {
    const janela = refIframe.current?.contentWindow;
    if (!janela) return;
    janela.postMessage({ tipo: "aliada-academia-tema", tema: temaAtual() }, window.location.origin);
  }, []);

  // [2.25.0]/C156 (AD-60) — pedido de troca de tema vindo do botão sol/lua do
  // cabeçalho do curso: a ALIADA alterna a classe "dark" no <html> e grava a
  // preferência (mesma via do alternador ThemeToggle). O MutationObserver
  // devolve o novo tema ao quadro na hora, sem recarregar.
  const alternarTema = React.useCallback(() => {
    const escuro = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", escuro);
    try { localStorage.setItem("aliada_theme_preference", escuro ? "dark" : "light"); } catch { /* noop */ }
  }, []);

  const devolverAoQuadro = React.useCallback((cert: CertPublico | null, origem: "emissao" | "consulta") => {
    const janela = refIframe.current?.contentWindow;
    if (!janela) return;
    janela.postMessage({ tipo: "aliada-academia-certificado-registrado", cert, origem }, window.location.origin);
  }, []);

  // [2.26.0]/C161 — promoção da conta para o Nível 3 no ato da emissão
  // (critério objetivo de mérito — Formação Limpeza Visionária concluída).
  // O nível é atributo do CADASTRO (base da ALIADA); o certificado em si não
  // fica aqui — o registro canônico é criado pela API no banco.
  const promoverNivelTres = React.useCallback((codigo: string) => {
    const { db, update } = useApp.getState();
    const pro = db.profissionais.find((p) => p.id === usuarioId);
    if (pro && pro.nivel !== 3) {
      update("profissionais", usuarioId, {
        nivel: 3,
        nivelMotivo: "Formação Limpeza Visionária concluída na Academia ALIADA — certificado " + codigo,
      });
    }
  }, [usuarioId]);

  // [2.26.0]/C161 — emissão pela API CRUD: o POST é idempotente por conta
  // (registro existente volta intacto — emissão única) e o código único nasce
  // NO SERVIDOR, gravado no banco. Nada é salvo no localStorage.
  const emitir = React.useCallback(async (resumo?: CertDoCurso) => {
    if (emitindoRef.current) return;
    emitindoRef.current = true;
    try {
      let nomeCompleto = usuarioNomeCompleto.trim();
      if (!nomeCompleto && resumo?.nomeCompleto) nomeCompleto = resumo.nomeCompleto.trim();
      if (!nomeCompleto) nomeCompleto = usuarioNome.trim();
      const r = await emitirCertificado({
        profissionalId: usuarioId,
        nomeCompleto,
        cpf: usuarioCpf || String(resumo?.cpf ?? ""),
        curso: resumo?.curso || "Limpeza Visionária — Curso Prático (Nível 1)",
        mediaQuizzes: resumo?.media ?? 0,
        pctAcertos: resumo?.pctAcertos ?? 0,
        dataConclusao: resumo?.dataConclusao || new Date().toISOString(),
      });
      if (r.certificado) {
        promoverNivelTres(r.certificado.codigo);
        // Registro novo → "emissao" (o quadro abre a página de parabéns);
        // registro que já existia → "consulta" (nenhuma navegação na entrada).
        devolverAoQuadro(r.certificado, r.jaEmitido ? "consulta" : "emissao");
      }
      // Sem resposta da API (banco indisponível): o quadro segue sem o certificado
      // e a próxima solicitação reabre a via — nada é emitido pela metade.
    } finally {
      emitindoRef.current = false;
    }
  }, [usuarioId, usuarioNome, usuarioNomeCompleto, usuarioCpf, promoverNivelTres, devolverAoQuadro]);

  // [2.26.0]/C161 — consulta na entrada do quadro: a API devolve o certificado
  // da conta (se existir) e o quadro o mantém só em memória — sem cópia local.
  const consultar = React.useCallback(async () => {
    const lista = await listarCertificados(usuarioId);
    devolverAoQuadro(lista[0] ?? null, "consulta");
  }, [usuarioId, devolverAoQuadro]);

  React.useEffect(() => {
    const aoMensagem = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      const d = ev.data as { tipo?: string; destino?: string; cert?: CertDoCurso } | null;
      if (!d || typeof d.tipo !== "string") return;
      if (d.tipo === "aliada-academia-pronta") enviarConfig();
      else if (d.tipo === "aliada-academia-navegar") {
        if (d.destino === "planos") router.push("/aliada/assinatura");
        else router.push("/aliada/hoje");
      } else if (d.tipo === "aliada-academia-tema-pedido") alternarTema();
      else if (d.tipo === "aliada-academia-certificado-solicitar") void emitir(d.cert);
      else if (d.tipo === "aliada-academia-certificado-consulta") void consultar();
      // Compatibilidade [2.25.0]: pacote antigo ainda envia o certificado pronto —
      // tratado como solicitação (o código mostrado volta correto do servidor).
      else if (d.tipo === "aliada-academia-certificado" && d.cert) void emitir(d.cert);
      else if (d.tipo === "aliada-academia-certificado-pdf") {
        // Página formal do certificado (dados do banco, via API) em nova aba.
        window.open("/aliada/certificado", "_blank", "noopener");
      }
    };
    window.addEventListener("message", aoMensagem);
    return () => window.removeEventListener("message", aoMensagem);
  }, [enviarConfig, router, alternarTema, emitir, consultar]);

  // Tema ao vivo: a ALIADA alterna a classe "dark" no <html>; o quadro acompanha
  // na hora, sem recarregar (plano de integração, Fase 7 — tema sincronizado).
  React.useEffect(() => {
    const obs = new MutationObserver(() => enviarTema());
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, [enviarTema]);

  return (
    <iframe
      ref={refIframe}
      src="/academia/index.html"
      title="Academia ALIADA — Formação Limpeza Visionária"
      onLoad={enviarConfig}
      className="block h-full w-full border-0 bg-background"
    />
  );
}
