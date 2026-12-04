"use client";

// C-22 — Central de ajuda do ZELO: respostas curtas, factuais, sem promessa de
// garantia e sem linguagem de segurança dos planos.
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, FixedNotice } from "@/components/kit";
import { K, TXT } from "@/lib/constants";

const PERGUNTAS: { q: string; a: string }[] = [
  { q: "Como a ordem dos resultados é decidida?", a: `Por quatro fatores com pesos públicos: Nível de Destaque 35%, avaliação 30%, perfil completo 20% e distância 15%. Nunca por preço, recusas ou rapidez de retorno. A folha completa está em "Critérios aplicados", dentro dos resultados da busca.` },
  { q: "Por que uma profissional não apareceu na minha busca?", a: "Ela pode ter declarado limites rígidos diferentes do seu pedido — área máxima, tipo de piso, animais, raio, janela semanal. Esses requisitos não são ajustáveis de sua parte e a lista explica os campos que reduziram resultados." },
  { q: "O valor combinado pode mudar?", a: "A faixa que você vê é a publicada por ela. O valor final é combinado entre vocês após o pedido completo. A plataforma não define preço e não custodia valores." },
  { q: "Em quanto tempo ela responde?", a: `O prazo corre por ${K.prazoRespostaHoras} horas a partir do primeiro momento elegível de notificação, ou até 2 horas antes do início da janela, o que ocorrer primeiro, com pausa entre 21h e 8h. Após ${K.desistenciaHoras} horas sem resposta, você pode desistir e redirecionar a outra profissional, sem consumir cota.` },
  { q: "Posso enviar fotos do meu imóvel?", a: "A plataforma não tem etapa de imagens e não armazena fotos do imóvel. Se quiser, envie fotos diretamente à profissional pelo aplicativo de mensagem de sua preferência." },
  { q: "Onde combino a entrada no imóvel?", a: "Direto com a profissional, pelo canal que preferirem. O chat bloqueia tentativas de enviar senha, código, chave ou trinca, e o acordo registra que a plataforma não guarda essas informações." },
  { q: "O pagamento é verificado?", a: `Não. A confirmação é declaratória: você declara "Pagamento Realizado" e ela declara "Pagamento Confirmado". A plataforma não sabe se o dinheiro chegou e não afirma que sabe. Não há comprovante, QR Code ou link bancário.` },
  { q: "Cancelou e agora?", a: "Vale a política de cancelamento que as partes escreveram no acordo. A plataforma não cobra multa, não decide quem paga e não aplica sanção de conta por cancelamento." },
];

export default function AjudaPage() {
  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Central de ajuda</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Respostas curtas sobre busca, pedidos, acordos e pagamento.</Caption>
        </div>

        <div className="space-y-3">
          {PERGUNTAS.map((p) => (
            <Card key={p.q} className="space-y-2">
              <CardTitle>{p.q}</CardTitle>
              <p className="text-sm text-foreground/90">{p.a}</p>
            </Card>
          ))}
        </div>

        <FixedNotice>{TXT.naoCustodia}</FixedNotice>
        <Caption>Não encontrou o que precisava? Use o Fale Conosco — toda mensagem gera protocolo e resposta em até {K.respostaGeralDias} dias úteis.</Caption>
      </div>
    </AppShell>
  );
}
