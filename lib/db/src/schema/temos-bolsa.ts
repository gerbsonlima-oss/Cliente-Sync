import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const temosBolsaClientesTable = pgTable("temos_bolsa_clientes", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull(),
  cpf: text("cpf").notNull().unique(),
  email: text("email").notNull().unique(),
  telefone: text("telefone").notNull(),
  cidade: text("cidade").notNull(),
  estado: text("estado").notNull(),
  cep: text("cep").notNull(),
  endereco: text("endereco").notNull(),
  dataNascimento: text("data_nascimento").notNull(),
  genero: text("genero").notNull(),
  rendaMensal: text("renda_mensal").notNull(),
  statusConta: text("status_conta").notNull().default("ativo"),
  plano: text("plano").notNull(),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTemosBolsaClienteSchema = createInsertSchema(temosBolsaClientesTable).omit({
  id: true,
  criadoEm: true,
});
export type InsertTemosBolsaCliente = z.infer<typeof insertTemosBolsaClienteSchema>;
export type TemosBolsaCliente = typeof temosBolsaClientesTable.$inferSelect;
