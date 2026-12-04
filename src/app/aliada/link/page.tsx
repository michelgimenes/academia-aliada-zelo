"use client";

// A-46/A-47 — Link de divulgação: endereço com sufixo e prévia idêntica à do
// visitante quando o plano é pago; prévia explicativa e UpsellNotice no LIVRE,
// sem endereço ativo. Item de captação (AD-21: sem atalho de contratação via ZELO).
// Nenhum hook condicional: o corpo renderiza após a hidratação e o useMemo roda sempre.
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import {
  Button,
  Badge,
  Caption,
  Card,
  CardTitle,
  Field,
  FixedNotice,
  Input,
  ScreenTitle,
  UpsellNotice,
  toast,
} from "@/components/kit";
import { TXT } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { PreviaPublica } from "../_kit4b/compartilhado";
import { slugProfissional, slugifyNome, slugPersonalizadoDisponivel } from "@/lib/utils";
import { Share2 } from "lucide-react";

export default function LinkPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const pro = useProfissionalAtual();
  const update = useApp((s) => s.update);
  const profissionais = useApp((s) => s.db.profissionais);
  const pago = !!pro && pro.plano.id !== "livre";
  const nomeExibicao = pro?.nomeExibicao ?? "";

  const slug = React.useMemo(
    () => (pago && pro ? slugProfissional(pro.id, nomeExibicao, pro.slugPersonalizado) : ""),
    [pago, pro, nomeExibicao]
  );

  // C111 (N4) — personalização do slug: sanitização ao vivo (mesmo slugifyNome),
  // mínimo de 3 caracteres, unicidade entre profissionais e slugs reservados.
  const sugerido = slugifyNome(nomeExibicao);
  const [novoSlug, setNovoSlug] = React.useState("");
  const [slugCarregado, setSlugCarregado] = React.useState(false);
  React.useEffect(() => {
    setNovoSlug(pro?.slugPersonalizado ?? "");
    setSlugCarregado(true);
  }, [pro?.slugPersonalizado]);
  const sanitizado = slugifyNome(novoSlug);
  const atual = pro?.slugPersonalizado ?? "";
  const mudou = slugCarregado && sanitizado !== atual;
  const disponibilidade = slugPersonalizadoDisponivel(sanitizado, pro?.id ?? "", profissionais);

  const salvarSlug = () => {
    if (!pro || !mudou || !disponibilidade.ok || !sanitizado) return;
    update("profissionais", pro.id, { slugPersonalizado: sanitizado });
    toast.sucesso("Endereço do link personalizado salvo. Compartilhe o novo endereço com seus clientes.");
  };

  const [origem, setOrigem] = React.useState("");

  React.useEffect(() => {
    setOrigem(window.location.origin);
  }, []);

  if (!pro) return null;
  const proN = pro;

  async function compartilhar() {
    const url = `${origem}/zelo/p/${slug}`;
    const dados = { title: `${proN.nomeExibicao} · ALIADA`, text: "Conheça meu perfil e peça orçamento para a sua casa.", url };
    try {
      const nav = (typeof navigator !== "undefined" ? navigator : undefined) as
        | (Navigator & { share?: (d: typeof dados) => Promise<void> })
        | undefined;
      if (nav && typeof nav.share === "function") {
        await nav.share(dados);
        return;
      }
      if (typeof navigator !== "undefined") await navigator.clipboard.writeText(url);
      toast.sucesso("Endereço copiado para a área de transferência.");
    } catch {
      toast.erro("Não foi possível compartilhar agora. Copie o endereço manualmente.");
    }
  }

  if (!pago) {
    return (
      <div className="space-y-4">
        <ScreenTitle>Link de divulgação</ScreenTitle>
        <Caption className="mt-1.5 mb-6">Recurso da assinatura paga. Aqui no plano gratuito você vê o que ele faz — sem endereço ativo.</Caption>

        <Card>
          <CardTitle>O que o link faz</CardTitle>
          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            <li>Endereço próprio com sufixo aleatório de 4 caracteres, sem dado pessoal no código</li>
            <li>Prévia idêntica à que o visitante verá, com foto, serviços, selo ou rótulo factual e faixas publicadas</li>
            <li>Pedido leve em dois estágios: estimativa sem cadastro e solicitação firme depois</li>
            <li>Clientes captados pelo link entram na sua carteira com rótulo próprio</li>
          </ul>
        </Card>

        <Card highlight="primary">
          <CardTitle>Prévia explicativa</CardTitle>
          <Caption className="mt-1">
            Sem assinatura paga, nenhum endereço é gerado e o item do menu não abre formulário. A prévia abaixo é a
            projeção pública do seu perfil, não o link ativo.
          </Caption>
          <div className="mt-3">
            <PreviaPublica pro={pro} />
          </div>
        </Card>

        <UpsellNotice
          lista={[
            "link público de divulgação com prévia rica",
            "carteira e orçamentos ilimitados",
            "solicitações recebidas ilimitadas",
            "histórico completo",
          ]}
        />
        <Link href="/aliada/assinatura">
          <Button variant="secondary">Ver minha assinatura</Button>
        </Link>

      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Link de divulgação</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Endereço com sufixo aleatório. A prévia abaixo é exatamente o que o visitante verá.</Caption>

      {pro.oculto && (
        <FixedNotice>
          Seu perfil está oculto: o link exibe apenas informações neutras com instrução de não indexação, sem
          formulário, até você reexibir.
        </FixedNotice>
      )}

      <Card highlight="primary">
        <CardTitle>
          <span className="inline-flex items-center gap-2">
            <Share2 className="h-5 w-5 text-primary" aria-hidden /> Endereço do seu link — captação de clientes
          </span>
        </CardTitle>
        <p className="mt-2 break-all rounded-lg border border-border bg-surface p-3 text-sm font-semibold">
          {origem ? `${origem}/zelo/p/${slug}` : `/zelo/p/${slug}`}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Modo do endereço: {pro.slugPersonalizado ? `personalizado (/zelo/p/${pro.slugPersonalizado})` : "automático, com sufixo aleatório"}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={compartilhar}>
            <span className="inline-flex items-center gap-2">
              <Share2 className="h-4 w-4" aria-hidden /> Compartilhar
            </span>
          </Button>
        </div>
      </Card>

      <Card>
        <CardTitle>Personalizar endereço (opcional)</CardTitle>
        <Caption className="mt-1">
          O endereço automático continua valendo. Personalizado, o endereço é único e estável — vale em qualquer
          navegador e persiste no seu cadastro.
        </Caption>
        <div className="mt-3 space-y-3">
          <Field
            label="Endereço desejado"
            help="Letras minúsculas e números; acentos e caracteres especiais são convertidos automaticamente. Mínimo de 3 caracteres."
            error={mudou && !disponibilidade.ok ? disponibilidade.motivo : undefined}
          >
            <Input
              value={novoSlug}
              onChange={(e) => setNovoSlug(slugifyNome(e.target.value))}
              placeholder={sugerido}
              aria-label="Endereço desejado do link público"
              maxLength={60}
            />
          </Field>
          {sanitizado && (
            <p className="break-all text-sm text-muted-foreground">
              Prévia do endereço: {origem ? `${origem}/zelo/p/` : "/zelo/p/"}
              <span className="font-semibold text-foreground">{sanitizado}</span>
            </p>
          )}
          {mudou && disponibilidade.ok && (
            <p className="text-sm" role="status">
              <Badge variant="ativo">Disponível</Badge>
            </p>
          )}
          {!mudou && atual && (
            <p className="text-sm text-muted-foreground" role="status">Este é o seu endereço personalizado atual.</p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setNovoSlug(sugerido)}>
              Usar sugerido ({sugerido})
            </Button>
            <Button onClick={salvarSlug} disabled={!mudou || !disponibilidade.ok || !sanitizado}>
              Salvar endereço
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <CardTitle>Prévia como o visitante verá</CardTitle>
        <div className="mt-3">
          <PreviaPublica pro={pro} />
        </div>
      </Card>

      <FixedNotice>{TXT.avisoLink}</FixedNotice>
      <FixedNotice>
        Trava de autocontratação no envio: contas com o mesmo documento, mesmo aparelho em sessão ativa recente ou
        mesmo endereço declarado não podem solicitar serviço a si mesmas por este link.
      </FixedNotice>

      <Card>
        <Caption>
          Contagem de acessos públicos por origem de rede tem teto de 30 por minuto, com resposta neutra acima disso.
          Prévias já encaminhadas em conversas pertencem ao cache do mensageiro e não são controláveis aqui; a página
          de destino sempre reflete o estado atual.
        </Caption>
      </Card>
    </div>
  );
}
