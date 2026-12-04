// Mapa completo de rotas — 4 superfícies, 150 telas (UI/UX A0)
// Cada entrada: [caminho, título, id da tela na especificação]
export const ROTAS: { path: string; titulo: string; id: string; app: string }[] = [
  // Compartilhadas — entrada e conta
  { path: "/aliada/entrar", titulo: "Entrar na ALIADA", id: "C-01", app: "aliada" },
  { path: "/zelo/entrar", titulo: "Entrar no ZELO", id: "C-02", app: "zelo" },
  { path: "/aliada/cadastro", titulo: "Criar conta profissional", id: "C-06", app: "aliada" },
  { path: "/zelo/cadastro", titulo: "Criar conta ZELO", id: "C-04", app: "zelo" },
  { path: "/aliada/aceite", titulo: "Termos e Privacidade", id: "C-16/C-17", app: "aliada" },
  { path: "/zelo/aceite", titulo: "Termos e Privacidade", id: "C-16/C-17", app: "zelo" },
  { path: "/aliada/seguranca-conta", titulo: "Segurança da conta", id: "C-18", app: "aliada" },
  { path: "/zelo/seguranca-conta", titulo: "Segurança da conta", id: "C-18", app: "zelo" },
  { path: "/aliada/conta", titulo: "Dados da conta", id: "C-18a", app: "aliada" },
  { path: "/zelo/conta", titulo: "Dados da conta", id: "C-18a", app: "zelo" },
  { path: "/aliada/excluir-conta", titulo: "Excluir conta", id: "C-19", app: "aliada" },
  { path: "/zelo/excluir-conta", titulo: "Excluir conta", id: "C-19", app: "zelo" },
  { path: "/aliada/cidade-uf", titulo: "Cidade e UF", id: "C-20", app: "aliada" },
  { path: "/zelo/cidade-uf", titulo: "Cidade e UF", id: "C-20", app: "zelo" },
  { path: "/aliada/ajuda", titulo: "Central de ajuda", id: "C-22", app: "aliada" },
  { path: "/zelo/ajuda", titulo: "Central de ajuda", id: "C-22", app: "zelo" },
  { path: "/aliada/fale-conosco", titulo: "Fale Conosco", id: "C-23", app: "aliada" },
  { path: "/zelo/fale-conosco", titulo: "Fale Conosco", id: "C-23", app: "zelo" },
  { path: "/aliada/mensagens", titulo: "Minhas Mensagens", id: "C-24", app: "aliada" },
  { path: "/zelo/mensagens", titulo: "Minhas Mensagens", id: "C-24", app: "zelo" },
  { path: "/aliada/mural", titulo: "Mural de Avisos", id: "C-25", app: "aliada" },
  { path: "/zelo/mural", titulo: "Mural de Avisos", id: "C-25", app: "zelo" },
  { path: "/aliada/direitos", titulo: "Meus dados e direitos", id: "C-26", app: "aliada" },
  { path: "/zelo/direitos", titulo: "Meus dados e direitos", id: "C-26", app: "zelo" },
  { path: "/aliada/notificacoes", titulo: "Preferências de notificação", id: "C-27", app: "aliada" },
  { path: "/zelo/notificacoes", titulo: "Preferências de notificação", id: "C-27", app: "zelo" },
  { path: "/aliada/denuncia", titulo: "Denúncia de conduta abusiva", id: "C-28", app: "aliada" },
  { path: "/zelo/denuncia", titulo: "Denúncia de conduta abusiva", id: "C-28", app: "zelo" },
  { path: "/aliada/emergencia", titulo: "Emergência", id: "C-29", app: "aliada" },
  // ALIADA — núcleo de execução
  { path: "/aliada/hoje", titulo: "Hoje", id: "A-01", app: "aliada" },
  { path: "/aliada/atendimento/[id]", titulo: "Atendimento", id: "A-12", app: "aliada" },
  { path: "/aliada/checklist-acordo/[id]", titulo: "Lista do acordo", id: "A-16", app: "aliada" },
  { path: "/aliada/checklist-privado/[id]", titulo: "Lista do compromisso", id: "A-17", app: "aliada" },
  { path: "/aliada/compartilhar-chegada/[id]", titulo: "Compartilhar chegada", id: "A-18", app: "aliada" },
  // ALIADA — solicitações
  { path: "/aliada/solicitacoes", titulo: "Caixa de solicitações", id: "A-02", app: "aliada" },
  { path: "/aliada/solicitacoes/[id]", titulo: "Detalhe da solicitação", id: "A-03", app: "aliada" },
  { path: "/aliada/solicitacoes/[id]/aceitar", titulo: "Aceitar e propor", id: "A-04", app: "aliada" },
  { path: "/aliada/solicitacoes/[id]/contrapropor", titulo: "Contrapropor", id: "A-05", app: "aliada" },
  { path: "/aliada/solicitacoes/[id]/recusar", titulo: "Recusar", id: "A-06", app: "aliada" },
  { path: "/aliada/cota", titulo: "Aviso de cota", id: "A-07", app: "aliada" },
  { path: "/aliada/conversa/[id]", titulo: "Conversa", id: "A-08", app: "aliada" },
  { path: "/aliada/acordo/[id]", titulo: "Acordo digital", id: "A-09", app: "aliada" },
  { path: "/aliada/acordo/[id]/aceite", titulo: "Aceite eletrônico", id: "A-10", app: "aliada" },
  { path: "/aliada/acordo/[id]/nova-versao", titulo: "Nova versão do acordo", id: "A-11", app: "aliada" },
  { path: "/aliada/acordo/[id]/quitacao", titulo: "Quitação", id: "A-13", app: "aliada" },
  { path: "/aliada/acordo/[id]/divergencia", titulo: "Divergência declaratória", id: "A-14", app: "aliada" },
  { path: "/aliada/acordo/[id]/nao-comparecimento", titulo: "Não comparecimento", id: "A-15", app: "aliada" },
  // ALIADA — agenda
  { path: "/aliada/agenda", titulo: "Agenda", id: "A-19/A-20", app: "aliada" },
  { path: "/aliada/agenda/regras", titulo: "Regras da agenda", id: "A-21", app: "aliada" },
  { path: "/aliada/agenda/sessao-privada", titulo: "Sessão privada externa", id: "A-22", app: "aliada" },
  { path: "/aliada/agenda/compromisso/[id]", titulo: "Compromisso próprio", id: "A-23", app: "aliada" },
  // ALIADA — carteira
  { path: "/aliada/carteira", titulo: "Clientes", id: "A-24", app: "aliada" },
  { path: "/aliada/carteira/[id]", titulo: "Ficha do cliente", id: "A-25", app: "aliada" },
  { path: "/aliada/carteira/arquivados", titulo: "Histórico e arquivados", id: "A-26", app: "aliada" },
  { path: "/aliada/carteira/exportar", titulo: "Exportar carteira", id: "A-27", app: "aliada" },
  { path: "/aliada/exportar-dados", titulo: "Exportação de dados", id: "A-28", app: "aliada" },
  // ALIADA — orçamentos
  { path: "/aliada/orcamentos", titulo: "Orçamentos", id: "A-29", app: "aliada" },
  { path: "/aliada/orcamentos/novo", titulo: "Novo orçamento", id: "A-30", app: "aliada" },
  { path: "/aliada/orcamentos/novo/simplificado", titulo: "Modo simplificado", id: "A-31", app: "aliada" },
  { path: "/aliada/orcamentos/novo/detalhado", titulo: "Modo detalhado", id: "A-32", app: "aliada" },
  { path: "/aliada/orcamentos/[id]", titulo: "Orçamento", id: "A-33/A-34", app: "aliada" },
  { path: "/aliada/orcamentos/[id]/clonar", titulo: "Clonar orçamento", id: "A-36", app: "aliada" },
  // ALIADA — perfil e divulgação
  { path: "/aliada/perfil", titulo: "Perfil público", id: "A-37", app: "aliada" },
  { path: "/aliada/perfil/servicos", titulo: "Serviços e capacidades", id: "A-38", app: "aliada" },
  { path: "/aliada/perfil/limites", titulo: "Limites e insumos", id: "A-39", app: "aliada" },
  { path: "/aliada/perfil/area", titulo: "Área de atendimento", id: "A-40", app: "aliada" },
  { path: "/aliada/perfil/regulados", titulo: "Serviços regulados", id: "A-41", app: "aliada" },
  { path: "/aliada/perfil/referencias", titulo: "Referências", id: "A-42", app: "aliada" },
  { path: "/aliada/perfil/pagamento", titulo: "Pagamento e condições", id: "A-43", app: "aliada" },
  { path: "/aliada/perfil/cancelamento", titulo: "Política de cancelamento", id: "A-44", app: "aliada" },
  { path: "/aliada/perfil/ocultar", titulo: "Ocultar perfil", id: "A-45", app: "aliada" },
  { path: "/aliada/perfil/faixas", titulo: "Faixas de valores", id: "A-37a", app: "aliada" },
  { path: "/aliada/link", titulo: "Link de divulgação", id: "A-46", app: "aliada" },
  { path: "/aliada/conferencia", titulo: "Conferência documental", id: "A-48", app: "aliada" },
  { path: "/aliada/nivel", titulo: "Nível e selos", id: "A-49", app: "aliada" },
  { path: "/aliada/assinatura", titulo: "Minha Assinatura", id: "A-50", app: "aliada" },
  // Academia ALIADA — sala interna de formação (fora da especificação UI/UX;
  // definida no plano de integração da Academia — ver ADENDO AD-55)
  { path: "/aliada/academia", titulo: "Academia", id: "A-academia", app: "aliada" },
  // Certificado de conclusão da Academia ([2.25.0]/C158; fora da especificação UI/UX)
  { path: "/aliada/certificado", titulo: "Certificado de conclusão", id: "A-certificado", app: "aliada" },
  { path: "/aliada/beneficios", titulo: "Benefícios incluídos", id: "A-51", app: "aliada" },
  { path: "/aliada/autonomia", titulo: "Painel de Autonomia", id: "A-52", app: "aliada" },
  { path: "/aliada/avaliacoes", titulo: "Avaliações", id: "A-53/A-54", app: "aliada" },
  { path: "/aliada/avaliacoes/avaliar", titulo: "Avaliar contratante", id: "A-53", app: "aliada" },
  { path: "/aliada/relatorios", titulo: "Relatórios", id: "A-55", app: "aliada" },
  { path: "/aliada/mais", titulo: "Mais", id: "A-menu", app: "aliada" },
  // ZELO
  { path: "/zelo/buscar", titulo: "Buscar", id: "Z-01", app: "zelo" },
  { path: "/zelo/buscar/resultados", titulo: "Resultados", id: "Z-05", app: "zelo" },
  { path: "/zelo/buscar/resultados/criterios", titulo: "Critérios aplicados", id: "Z-06", app: "zelo" },
  { path: "/zelo/buscar/resultados/relaxamento", titulo: "Relaxamento da busca", id: "Z-07/Z-08/Z-09", app: "zelo" },
  { path: "/zelo/p/[slug]", titulo: "Perfil público", id: "Z-10/P-01", app: "zelo" },
  { path: "/zelo/buscar/selecao", titulo: "Seleção", id: "Z-11", app: "zelo" },
  { path: "/zelo/buscar/revisao", titulo: "Revisão e envio", id: "Z-12", app: "zelo" },
  { path: "/zelo/solicitacoes", titulo: "Pedidos", id: "Z-14", app: "zelo" },
  { path: "/zelo/solicitacoes/[id]", titulo: "Detalhe do pedido", id: "Z-15", app: "zelo" },
  { path: "/zelo/solicitacoes/[id]/desistir", titulo: "Desistência", id: "Z-16", app: "zelo" },
  { path: "/zelo/conversa/[id]", titulo: "Conversa", id: "Z-17", app: "zelo" },
  { path: "/zelo/acordo/[id]", titulo: "Acordo digital", id: "Z-18", app: "zelo" },
  { path: "/zelo/atendimento/[id]", titulo: "Atendimento", id: "Z-19", app: "zelo" },
  { path: "/zelo/atendimento/[id]/quitacao", titulo: "Quitação", id: "Z-20", app: "zelo" },
  { path: "/zelo/acordo/[id]/divergencia", titulo: "Divergência declaratória", id: "Z-21", app: "zelo" },
  { path: "/zelo/acordo/[id]/cancelamento", titulo: "Cancelamento", id: "Z-22", app: "zelo" },
  { path: "/zelo/avaliar/[id]", titulo: "Avaliar profissional", id: "Z-24", app: "zelo" },
  { path: "/zelo/favoritos", titulo: "Favoritos", id: "Z-25", app: "zelo" },
  { path: "/zelo/favoritos/recontratar/[id]", titulo: "Recontratar", id: "Z-26", app: "zelo" },
  { path: "/zelo/recomendacoes", titulo: "Minhas Recomendações", id: "Z-27", app: "zelo" },
  { path: "/zelo/pedidos-abertos", titulo: "Pedidos em aberto", id: "Z-28", app: "zelo" },
  { path: "/zelo/imoveis", titulo: "Imóveis", id: "Z-02", app: "zelo" },
  { path: "/zelo/imoveis/[id]", titulo: "Ficha do imóvel", id: "Z-03", app: "zelo" },
  { path: "/zelo/imoveis/novo", titulo: "Cadastrar imóvel", id: "Z-04", app: "zelo" },
  { path: "/zelo/mais", titulo: "Mais", id: "Z-menu", app: "zelo" },
  { path: "/zelo/perfil", titulo: "Meu perfil", id: "Z-conta", app: "zelo" },
  // Pública
  { path: "/publica/selos", titulo: "Entenda nossos Selos", id: "P-07", app: "publica" },
  { path: "/publica/privacidade", titulo: "Aviso de Privacidade", id: "P-08", app: "publica" },
  { path: "/publica/termos", titulo: "Termos de Uso", id: "P-09", app: "publica" },
  { path: "/publica/direitos", titulo: "Canal de direitos sem conta", id: "P-10", app: "publica" },
  { path: "/publica/lista-espera", titulo: "Lista de espera confirmada", id: "P-11", app: "publica" },
  { path: "/publica/encarregado", titulo: "Encarregado de dados", id: "P-08", app: "publica" },
  // Validação online de certificado da Academia ([2.25.0]/C158; fora da especificação UI/UX)
  { path: "/publica/validar-certificado", titulo: "Validar certificado", id: "P-validar-certificado", app: "publica" },
  // Administração
  { path: "/admin", titulo: "Entrada da administração", id: "AD-01", app: "admin" },
  { path: "/admin/dashboard", titulo: "Painel", id: "AD-03", app: "admin" },
  { path: "/admin/filas/conferencia", titulo: "Fila de conferência documental", id: "AD-04", app: "admin" },
  { path: "/admin/filas/licencas", titulo: "Fila de licenças reguladas", id: "AD-05", app: "admin" },
  { path: "/admin/moderacao/denuncias", titulo: "Denúncias", id: "AD-06", app: "admin" },
  { path: "/admin/moderacao/avaliacoes", titulo: "Moderação de avaliações e recomendações", id: "AD-07", app: "admin" },
  { path: "/admin/atendimento", titulo: "Atendimento", id: "AD-08", app: "admin" },
  { path: "/admin/catalogo", titulo: "Catálogo de serviços", id: "AD-09", app: "admin" },
  { path: "/admin/planos", titulo: "Planos", id: "AD-10", app: "admin" },
  { path: "/admin/planos/portao", titulo: "Portão do benefício externo", id: "AD-11", app: "admin" },
  { path: "/admin/cache", titulo: "Cache e invalidação", id: "AD-12", app: "admin" },
  { path: "/admin/auditoria-ordenacao", titulo: "Auditoria de ordenação", id: "AD-13", app: "admin" },
  { path: "/admin/financeiro", titulo: "Financeiro", id: "AD-14", app: "admin" },
  { path: "/admin/autonomia-agregado", titulo: "Autonomia — agregado", id: "AD-15", app: "admin" },
  { path: "/admin/trilha", titulo: "Trilha de ações", id: "AD-16", app: "admin" },
  { path: "/admin/mural", titulo: "Mural", id: "AD-17", app: "admin" },
  { path: "/admin/incidentes", titulo: "Incidentes", id: "AD-18", app: "admin" },
  { path: "/admin/administradores", titulo: "Administradores", id: "AD-19", app: "admin" },
  { path: "/admin/nivel-destaque", titulo: "Nível de destaque", id: "AD-20", app: "admin" },
  { path: "/admin/registro-protegido", titulo: "Registro protegido", id: "AD-21", app: "admin" },
  { path: "/admin/coeficientes", titulo: "Coeficientes de tempo", id: "AD-22", app: "admin" },
  { path: "/admin/pesos", titulo: "Pesos de ordenação", id: "AD-23", app: "admin" },
  { path: "/admin/demanda-reprimida", titulo: "Demanda reprimida", id: "AD-24", app: "admin" },
];

export function tituloDaRota(pathname: string): string {
  const exata = ROTAS.find((r) => r.path === pathname);
  if (exata) return exata.titulo;
  // match dinâmico: /aliada/acordo/[id] etc.
  const parts = pathname.split("/").filter(Boolean);
  for (const r of ROTAS) {
    const rp = r.path.split("/").filter(Boolean);
    if (rp.length !== parts.length) continue;
    let ok = true;
    for (let i = 0; i < rp.length; i++) {
      if (rp[i].startsWith("[")) continue;
      if (rp[i] !== parts[i]) { ok = false; break; }
    }
    if (ok) return r.titulo;
  }
  return "";
}
