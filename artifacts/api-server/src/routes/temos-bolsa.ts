import { Router, type IRouter } from "express";
import { db, temosBolsaClientesTable } from "@workspace/db";
import { eq, count, desc, sql } from "drizzle-orm";
import { gerarCliente } from "../data/brasileiros";

const router: IRouter = Router();

router.get("/temos-bolsa/clientes", async (req, res) => {
  try {
    const page = parseInt(String(req.query.page ?? "1"));
    const limit = Math.min(parseInt(String(req.query.limit ?? "50")), 500);
    const offset = (page - 1) * limit;

    const [clientes, total] = await Promise.all([
      db.select().from(temosBolsaClientesTable).orderBy(desc(temosBolsaClientesTable.criadoEm)).limit(limit).offset(offset),
      db.select({ count: count() }).from(temosBolsaClientesTable),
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
    res.status(500).json({ error: "Erro ao buscar clientes" });
  }
});

router.get("/temos-bolsa/clientes/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const clientes = await db.select().from(temosBolsaClientesTable).where(eq(temosBolsaClientesTable.id, id));
    if (clientes.length === 0) return res.status(404).json({ error: "Cliente não encontrado" });
    res.json(clientes[0]);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Erro ao buscar cliente" });
  }
});

router.get("/temos-bolsa/stats", async (_req, res) => {
  try {
    const [total, porEstado, porPlano] = await Promise.all([
      db.select({ count: count() }).from(temosBolsaClientesTable),
      db.select({
        estado: temosBolsaClientesTable.estado,
        total: count(),
      }).from(temosBolsaClientesTable).groupBy(temosBolsaClientesTable.estado).orderBy(desc(count())),
      db.select({
        plano: temosBolsaClientesTable.plano,
        total: count(),
      }).from(temosBolsaClientesTable).groupBy(temosBolsaClientesTable.plano).orderBy(desc(count())),
    ]);

    res.json({
      totalClientes: total[0].count,
      porEstado,
      porPlano,
    });
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar stats" });
  }
});

router.post("/temos-bolsa/adicionar", async (req, res) => {
  try {
    const quantidade = Math.min(parseInt(String(req.body.quantidade ?? "10")), 100);
    const novos = [];
    for (let i = 0; i < quantidade; i++) {
      novos.push(gerarCliente());
    }
    const inseridos = await db.insert(temosBolsaClientesTable).values(novos).returning();
    res.json({ inseridos: inseridos.length, clientes: inseridos });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Erro ao adicionar clientes" });
  }
});

export default router;
