import { Router, type IRouter } from "express";
import { db, simulationConfigTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getSimulationStatus } from "../simulation/scheduler";

const router: IRouter = Router();

router.get("/simulation/config", async (_req, res) => {
  try {
    const configs = await db.select().from(simulationConfigTable);
    const map: Record<string, string> = {};
    for (const c of configs) map[c.chave] = c.valor;
    res.json({
      engajjiIntervalMinutos: parseFloat(map["engajji_interval_minutos"] ?? "2"),
      engajjiQuantidadePorLote: parseInt(map["engajji_quantidade_por_lote"] ?? "15"),
      temosBolsaIntervalMinutos: parseFloat(map["temos_bolsa_interval_minutos"] ?? "3"),
      temosBolsaQuantidadePorLote: parseInt(map["temos_bolsa_quantidade_por_lote"] ?? "10"),
      simulacaoAtiva: map["simulacao_ativa"] === "true",
    });
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar configuração" });
  }
});

router.put("/simulation/config", async (req, res) => {
  try {
    const {
      engajjiIntervalMinutos,
      engajjiQuantidadePorLote,
      temosBolsaIntervalMinutos,
      temosBolsaQuantidadePorLote,
      simulacaoAtiva,
    } = req.body;

    const updates: Array<{ chave: string; valor: string }> = [];

    if (engajjiIntervalMinutos !== undefined) updates.push({ chave: "engajji_interval_minutos", valor: String(engajjiIntervalMinutos) });
    if (engajjiQuantidadePorLote !== undefined) updates.push({ chave: "engajji_quantidade_por_lote", valor: String(engajjiQuantidadePorLote) });
    if (temosBolsaIntervalMinutos !== undefined) updates.push({ chave: "temos_bolsa_interval_minutos", valor: String(temosBolsaIntervalMinutos) });
    if (temosBolsaQuantidadePorLote !== undefined) updates.push({ chave: "temos_bolsa_quantidade_por_lote", valor: String(temosBolsaQuantidadePorLote) });
    if (simulacaoAtiva !== undefined) updates.push({ chave: "simulacao_ativa", valor: String(simulacaoAtiva) });

    for (const u of updates) {
      await db.insert(simulationConfigTable).values({ chave: u.chave, valor: u.valor })
        .onConflictDoUpdate({ target: simulationConfigTable.chave, set: { valor: u.valor, atualizadoEm: new Date() } });
    }

    const { scheduleReload } = await import("../simulation/scheduler");
    scheduleReload();

    res.json({ mensagem: "Configuração atualizada com sucesso" });
  } catch (err) {
    res.status(500).json({ error: "Erro ao atualizar configuração" });
  }
});

router.get("/simulation/status", (_req, res) => {
  res.json(getSimulationStatus());
});

export default router;
