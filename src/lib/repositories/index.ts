// Repositories Index — ALIADA · ZELO
// Exporta todos os repositórios para uso na aplicação.

// Base
export * from "./base";

// Auth
export { DispositivoRepository, SessaoRepository } from "./auth";

// Users
export { UserRepository, ProfissionalRepository, ContratanteRepository, AdminUserRepository } from "./user";

// Imóveis
export { ImovelRepository } from "./imovel";

// Solicitações, Conversas, Mensagens
export { SolicitacaoRepository, ConversaRepository, MensagemRepository } from "./solicitacao";

// Acordos, Pagamentos, Checklists
export { AcordoRepository, PagamentoRepository, ChecklistAcordoRepository, ChecklistPrivadoRepository } from "./acordo";

// Agenda (Carteira, Compromissos, Orçamentos)
export { CarteiraClienteRepository, CompromissoProprioRepository, OrcamentoRepository } from "./agenda";

// Reputação
export { AvaliacaoRepository, FavoritoRepository, RecomendacaoRepository } from "./reputacao";

// Suporte & Admin
export {
  FaleConoscoRepository,
  MuralRepository,
  NotificacaoRepository,
  DenunciaRepository,
  ListaEsperaRepository,
  PlanoExtraRepository,
  FilaConferenciaRepository,
  FilaLicencaRepository,
  TrilhaRepository,
  IncidenteRepository,
  ConsultaRegistroProtegidoRepository,
  DemandaReprimidaRepository,
  PedidosAbertosRepository,
  CandidaturasRepository,
} from "./suporte";

// Certificado
export { CertificadoRepository } from "./certificado";

// Factory para criar todos os repositórios de uma vez
import { PrismaClient } from "@prisma/client";
import { DispositivoRepository, SessaoRepository } from "./auth";
import { UserRepository, ProfissionalRepository, ContratanteRepository, AdminUserRepository } from "./user";
import { ImovelRepository } from "./imovel";
import { SolicitacaoRepository, ConversaRepository, MensagemRepository } from "./solicitacao";
import { AcordoRepository, PagamentoRepository, ChecklistAcordoRepository, ChecklistPrivadoRepository } from "./acordo";
import { CarteiraClienteRepository, CompromissoProprioRepository, OrcamentoRepository } from "./agenda";
import { AvaliacaoRepository, FavoritoRepository, RecomendacaoRepository } from "./reputacao";
import {
  FaleConoscoRepository,
  MuralRepository,
  NotificacaoRepository,
  DenunciaRepository,
  ListaEsperaRepository,
  PlanoExtraRepository,
  FilaConferenciaRepository,
  FilaLicencaRepository,
  TrilhaRepository,
  IncidenteRepository,
  ConsultaRegistroProtegidoRepository,
  DemandaReprimidaRepository,
  PedidosAbertosRepository,
  CandidaturasRepository,
} from "./suporte";
import { CertificadoRepository } from "./certificado";

export interface Repositories {
  // Auth
  dispositivo: DispositivoRepository;
  sessao: SessaoRepository;
  // Users
  user: UserRepository;
  profissional: ProfissionalRepository;
  contratante: ContratanteRepository;
  adminUser: AdminUserRepository;
  // Imóveis
  imovel: ImovelRepository;
  // Solicitações
  solicitacao: SolicitacaoRepository;
  conversa: ConversaRepository;
  mensagem: MensagemRepository;
  // Acordos
  acordo: AcordoRepository;
  pagamento: PagamentoRepository;
  checklistAcordo: ChecklistAcordoRepository;
  checklistPrivado: ChecklistPrivadoRepository;
  // Agenda
  carteira: CarteiraClienteRepository;
  compromisso: CompromissoProprioRepository;
  orcamento: OrcamentoRepository;
  // Reputação
  avaliacao: AvaliacaoRepository;
  favorito: FavoritoRepository;
  recomendacao: RecomendacaoRepository;
  // Suporte & Admin
  faleConosco: FaleConoscoRepository;
  mural: MuralRepository;
  notificacao: NotificacaoRepository;
  denuncia: DenunciaRepository;
  listaEspera: ListaEsperaRepository;
  planoExtra: PlanoExtraRepository;
  filaConferencia: FilaConferenciaRepository;
  filaLicenca: FilaLicencaRepository;
  trilha: TrilhaRepository;
  incidente: IncidenteRepository;
  consultaRegistro: ConsultaRegistroProtegidoRepository;
  demandaReprimida: DemandaReprimidaRepository;
  pedidosAbertos: PedidosAbertosRepository;
  candidaturas: CandidaturasRepository;
  // Certificado
  certificado: CertificadoRepository;
}

export function createRepositories(prisma: PrismaClient): Repositories {
  return {
    // Auth
    dispositivo: new DispositivoRepository(prisma),
    sessao: new SessaoRepository(prisma),
    // Users
    user: new UserRepository(prisma),
    profissional: new ProfissionalRepository(prisma),
    contratante: new ContratanteRepository(prisma),
    adminUser: new AdminUserRepository(prisma),
    // Imóveis
    imovel: new ImovelRepository(prisma),
    // Solicitações
    solicitacao: new SolicitacaoRepository(prisma),
    conversa: new ConversaRepository(prisma),
    mensagem: new MensagemRepository(prisma),
    // Acordos
    acordo: new AcordoRepository(prisma),
    pagamento: new PagamentoRepository(prisma),
    checklistAcordo: new ChecklistAcordoRepository(prisma),
    checklistPrivado: new ChecklistPrivadoRepository(prisma),
    // Agenda
    carteira: new CarteiraClienteRepository(prisma),
    compromisso: new CompromissoProprioRepository(prisma),
    orcamento: new OrcamentoRepository(prisma),
    // Reputação
    avaliacao: new AvaliacaoRepository(prisma),
    favorito: new FavoritoRepository(prisma),
    recomendacao: new RecomendacaoRepository(prisma),
    // Suporte & Admin
    faleConosco: new FaleConoscoRepository(prisma),
    mural: new MuralRepository(prisma),
    notificacao: new NotificacaoRepository(prisma),
    denuncia: new DenunciaRepository(prisma),
    listaEspera: new ListaEsperaRepository(prisma),
    planoExtra: new PlanoExtraRepository(prisma),
    filaConferencia: new FilaConferenciaRepository(prisma),
    filaLicenca: new FilaLicencaRepository(prisma),
    trilha: new TrilhaRepository(prisma),
    incidente: new IncidenteRepository(prisma),
    consultaRegistro: new ConsultaRegistroProtegidoRepository(prisma),
    demandaReprimida: new DemandaReprimidaRepository(prisma),
    pedidosAbertos: new PedidosAbertosRepository(prisma),
    candidaturas: new CandidaturasRepository(prisma),
    // Certificado
    certificado: new CertificadoRepository(prisma),
  };
}