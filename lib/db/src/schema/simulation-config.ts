import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const simulationConfigTable = pgTable("simulation_config", {
  id: serial("id").primaryKey(),
  chave: text("chave").notNull().unique(),
  valor: text("valor").notNull(),
  atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSimulationConfigSchema = createInsertSchema(simulationConfigTable).omit({
  id: true,
  atualizadoEm: true,
});
export type InsertSimulationConfig = z.infer<typeof insertSimulationConfigSchema>;
export type SimulationConfig = typeof simulationConfigTable.$inferSelect;
