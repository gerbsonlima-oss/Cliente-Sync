import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const engajjiClientesTable = pgTable("engajji_clientes", {
  id: serial("id").primaryKey(),
  temosBolsaId: integer("temos_bolsa_id").notNull(),
  nome: text("nome").notNull(),
  cpf: text("cpf").notNull(),
  email: text("email").notNull(),
  telefone: text("telefone").notNull(),
  cidade: text("cidade").notNull(),
  estado: text("estado").notNull(),
  plano: text("plano").notNull(),
  planoEngajji: text("plano_engajji").notNull().default("starter"),
  statusConta: text("status_conta").notNull().default("ativo"),
  adicionadoEm: timestamp("adicionado_em", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEngajjiClienteSchema = createInsertSchema(engajjiClientesTable).omit({
  id: true,
  adicionadoEm: true,
});
export type InsertEngajjiCliente = z.infer<typeof insertEngajjiClienteSchema>;
export type EngajjiCliente = typeof engajjiClientesTable.$inferSelect;
