import { Router, type IRouter } from "express";
import { db, temosBolsaClientesTable, engajjiClientesTable } from "@workspace/db";
import { asc } from "drizzle-orm";

const router: IRouter = Router();

function escapeCSV(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCSV(headers: string[], rows: string[][]): string {
  const head = headers.map(escapeCSV).join(",");
  const body = rows.map(row => row.map(escapeCSV).join(",")).join("\n");
  return `${head}\n${body}`;
}

router.get("/export/temos-bolsa", async (req, res) => {
  try {
    const clientes = await db.select().from(temosBolsaClientesTable).orderBy(asc(temosBolsaClientesTable.id));

    const headers = ["ID", "Nome", "CPF", "Email", "Telefone", "Cidade", "Estado", "CEP", "Endereço", "Data Nascimento", "Gênero", "Renda Mensal", "Plano", "Status", "Criado Em"];
    const rows = clientes.map(c => [
      String(c.id),
      c.nome,
      c.cpf,
      c.email,
      c.telefone,
      c.cidade,
      c.estado,
      c.cep,
      c.endereco,
      c.dataNascimento,
      c.genero,
      c.rendaMensal,
      c.plano,
      c.statusConta,
      new Date(c.criadoEm).toLocaleString("pt-BR"),
    ]);

    const csv = toCSV(headers, rows);
    const filename = `temos-bolsa-clientes-${new Date().toISOString().slice(0, 10)}.csv`;

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send("\uFEFF" + csv);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Erro ao exportar dados" });
  }
});

router.get("/export/engajji", async (req, res) => {
  try {
    const clientes = await db.select().from(engajjiClientesTable).orderBy(asc(engajjiClientesTable.id));

    const headers = ["ID", "TB ID", "Nome", "CPF", "Email", "Telefone", "Cidade", "Estado", "Plano TB", "Plano Engajji", "Status", "Adicionado Em"];
    const rows = clientes.map(c => [
      String(c.id),
      String(c.temosBolsaId),
      c.nome,
      c.cpf,
      c.email,
      c.telefone,
      c.cidade,
      c.estado,
      c.plano,
      c.planoEngajji,
      c.statusConta,
      new Date(c.adicionadoEm).toLocaleString("pt-BR"),
    ]);

    const csv = toCSV(headers, rows);
    const filename = `engajji-clientes-${new Date().toISOString().slice(0, 10)}.csv`;

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send("\uFEFF" + csv);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Erro ao exportar dados" });
  }
});

export default router;
