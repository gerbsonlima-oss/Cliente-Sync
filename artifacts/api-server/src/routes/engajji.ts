import { Router, type IRouter } from "express";
import { db, engajjiClientesTable, temosBolsaClientesTable, simulationConfigTable } from "@workspace/db";
import { eq, count, desc, notInArray, sql } from "drizzle-orm";
import { gerarClienteEngajji } from "../data/brasileiros";

const router: IRouter = Router();

router.get("/engajji/clientes", async (req, res) => {
  try {
    const page = parseInt(String(req.query.page ?? "1"));
    const limit = Math.min(parseInt(String(req.query.limit ?? "50")), 500);
    const offset = (page - 1) * limit;

    const [clientes, total] = await Promise.all([
      db.select().from(engajjiClientesTable).orderBy(desc(engajjiClientesTable.adicionadoEm)).limit(limit).offset(offset),
      db.select({ count: count() }).from(engajjiClientesTable),
    ]);

    res.json({
      data: clientes,
      meta: {
        total: total[0].count,
        page,
        limit,
        totalPages: Math.ceil(total[0].count / limit),
      }
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Erro ao buscar clientes Engajji" });
  }
});

router.get("/engajji/clientes/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const clientes = await db.select().from(engajjiClientesTable).where(eq(engajjiClientesTable.id, id));
    if (clientes.length === 0) return res.status(404).json({ error: "Cliente não encontrado" });
    res.json(clientes[0]);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Erro ao buscar cliente" });
  }
});

router.get("/engajji/stats", async (_req, res) => {
  try {
    const [total, porEstado, porPlano, porPlanoEngajji] = await Promise.all([
      db.select({ count: count() }).from(engajjiClientesTable),
      db.select({
        estado: engajjiClientesTable.estado,
        total: count(),
      }).from(engajjiClientesTable).groupBy(engajjiClientesTable.estado).orderBy(desc(count())),
      db.select({
        plano: engajjiClientesTable.plano,
        total: count(),
      }).from(engajjiClientesTable).groupBy(engajjiClientesTable.plano).orderBy(desc(count())),
      db.select({
        planoEngajji: engajjiClientesTable.planoEngajji,
        total: count(),
      }).from(engajjiClientesTable).groupBy(engajjiClientesTable.planoEngajji).orderBy(desc(count())),
    ]);

    res.json({
      totalClientes: total[0].count,
      porEstado,
      porPlano,
      porPlanoEngajji,
    });
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar stats Engajji" });
  }
});

router.post("/engajji/reset", async (req, res) => {
  try {
    const deletados = await db.delete(engajjiClientesTable).returning();
    res.json({ mensagem: "Base Engajji zerada com sucesso", clientesRemovidos: deletados.length });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Erro ao resetar base Engajji" });
  }
});

router.post("/engajji/importar", async (req, res) => {
  try {
    const quantidade = Math.min(parseInt(String(req.body.quantidade ?? "10")), 200);

    const jaImportados = await db.select({ id: engajjiClientesTable.temosBolsaId }).from(engajjiClientesTable);
    const idsImportados = jaImportados.map(r => r.temosBolsaId);

    let candidatos;
    if (idsImportados.length === 0) {
      candidatos = await db.select().from(temosBolsaClientesTable)
        .orderBy(sql`RANDOM()`).limit(quantidade);
    } else {
      candidatos = await db.select().from(temosBolsaClientesTable)
        .where(notInArray(temosBolsaClientesTable.id, idsImportados))
        .orderBy(sql`RANDOM()`).limit(quantidade);
    }

    if (candidatos.length === 0) {
      return res.json({ mensagem: "Todos os clientes do Temos Bolsa já foram importados", inseridos: 0 });
    }

    const novos = candidatos.map(c => gerarClienteEngajji(c));
    const inseridos = await db.insert(engajjiClientesTable).values(novos).returning();

    res.json({ inseridos: inseridos.length, clientes: inseridos });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Erro ao importar clientes para Engajji" });
  }
});

export default router;
