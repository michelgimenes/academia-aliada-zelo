// Certificado Repository — ALIADA · ZELO
// Acesso ao certificado da Academia (dado canônico no banco).

import { PrismaClient, Certificado, Prisma } from "@prisma/client";
import { BaseRepository, PaginationParams, applyPagination } from "./base";

export class CertificadoRepository extends BaseRepository<
  Certificado,
  Prisma.CertificadoCreateInput,
  Prisma.CertificadoUpdateInput
> {
  constructor(private prisma: PrismaClient) {
    super(prisma);
  }

  async create(data: Prisma.CertificadoCreateInput): Promise<Certificado> {
    return this.prisma.certificado.create({ data });
  }

  async findById(id: string): Promise<Certificado | null> {
    return this.prisma.certificado.findUnique({ where: { id } });
  }

  async findByCodigo(codigo: string): Promise<Certificado | null> {
    return this.prisma.certificado.findUnique({ where: { codigo } });
  }

  async findByProfissional(profissionalId: string): Promise<Certificado | null> {
    return this.prisma.certificado.findUnique({ where: { profissionalId } });
  }

  async findMany(where?: Prisma.CertificadoWhereInput, params?: PaginationParams): Promise<Certificado[]> {
    if (params) {
      const result = await applyPagination(
        (args) => this.prisma.certificado.findMany({ ...args, where, orderBy: { emitidoEm: "desc" } }),
        () => this.prisma.certificado.count({ where }),
        params
      );
      return result.data;
    }
    return this.prisma.certificado.findMany({ where, orderBy: { emitidoEm: "desc" } });
  }

  async findManyPaginated(where?: Prisma.CertificadoWhereInput, params?: PaginationParams) {
    return applyPagination(
      (args) => this.prisma.certificado.findMany({ ...args, where, orderBy: { emitidoEm: "desc" } }),
      () => this.prisma.certificado.count({ where }),
      params
    );
  }

  async update(id: string, data: Prisma.CertificadoUpdateInput): Promise<Certificado> {
    return this.prisma.certificado.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.certificado.delete({ where: { id } });
  }

  async count(where?: Prisma.CertificadoWhereInput): Promise<number> {
    return this.prisma.certificado.count({ where });
  }

  // Emissão idempotente: retorna existente se já houver para o profissional
  async emitirOuBuscar(data: Prisma.CertificadoCreateInput): Promise<Certificado> {
    const existing = await this.findByProfissional(data.profissionalId);
    if (existing) return existing;
    return this.create(data);
  }
}