import { Router, type IRouter } from "express";
import { db, temosBolsaClientesTable, engajjiClientesTable } from "@workspace/db";

const router: IRouter = Router();

function parseCSV(raw: string): Array<Record<string, string>> {
  const lines = raw.trim().split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, "").toLowerCase());

  return lines.slice(1).map(line => {
    const values: string[] = [];
    let inQuote = false;
    let current = "";
    for (const ch of line) {
      if (ch === '"') { inQuote = !inQuote; continue; }
      if (ch === "," && !inQuote) { values.push(current.trim()); current = ""; continue; }
      current += ch;
    }
    values.push(current.trim());

    const row: Record<string, string> = {};
    headers.forEach((h, i) => { row[h] = values[i] ?? ""; });
    return row;
  });
}

function col(row: Record<string, string>, ...aliases: string[]): string {
  for (const a of aliases) {
    const v = row[a];
    if (v !== undefined && v !== "") return v;
  }
  return "";
}

router.post("/import/temos-bolsa", async (req, res) => {
  try {
    const { csvData } = req.body as { csvData?: string };
    if (!csvData || typeof csvData !== "string") {
      return res.status(400).json({ error: "Campo csvData é obrigatório" });
    }

    const rows = parseCSV(csvData);
    if (rows.length === 0) {
      return res.status(400).json({ error: "CSV vazio ou inválido. Verifique se há cabeçalho e dados." });
    }

    const errors: string[] = [];
    const clientes: typeof temosBolsaClientesTable.$inferInsert[] = [];

    rows.forEach((row, i) => {
      const nome = col(row, "nome", "name");
      const cpf = col(row, "cpf");
      const email = col(row, "email", "e-mail");

      if (!nome) { errors.push(`Linha ${i + 2}: campo "nome" obrigatório`); return; }
      if (!cpf) { errors.push(`Linha ${i + 2}: campo "cpf" obrigatório`); return; }
      if (!email) { errors.push(`Linha ${i + 2}: campo "email" obrigatório`); return; }

      clientes.push({
        nome,
        cpf,
        email,
        telefone: col(row, "telefone", "fone", "phone") || "(11) 99999-0000",
        cidade: col(row, "cidade", "city") || "São Paulo",
        estado: col(row, "estado", "uf", "state") || "SP",
        cep: col(row, "cep") || "01001-000",
        endereco: col(row, "endereco", "endereço", "address") || "Rua Desconhecida, 0",
        dataNascimento: col(row, "datanascimento", "data_nascimento", "data nascimento", "nascimento") || "1990-01-01",
        genero: col(row, "genero", "gênero", "sexo", "gender") || "Não informado",
        rendaMensal: col(row, "rendamensal", "renda_mensal", "renda", "income") || "3000.00",
        statusConta: col(row, "statusconta", "status_conta", "status") || "ativo",
        plano: col(row, "plano", "plan") || "Básico",
      });
    });

    if (clientes.length === 0) {
      return res.status(400).json({ error: "Nenhum cliente válido encontrado", detalhes: errors });
    }

    const inseridos = await db
      .insert(temosBolsaClientesTable)
      .values(clientes)
      .onConflictDoNothing()
      .returning();

    res.json({
      inseridos: inseridos.length,
      total: rows.length,
      ignorados: rows.length - inseridos.length - errors.length,
      erros: errors,
      mensagem: `${inseridos.length} clientes importados para Temos Bolsa com sucesso!`,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Erro ao importar clientes" });
  }
});

router.post("/import/engajji", async (req, res) => {
  try {
    const { csvData } = req.body as { csvData?: string };
    if (!csvData || typeof csvData !== "string") {
      return res.status(400).json({ error: "Campo csvData é obrigatório" });
    }

    const rows = parseCSV(csvData);
    if (rows.length === 0) {
      return res.status(400).json({ error: "CSV vazio ou inválido. Verifique se há cabeçalho e dados." });
    }

    const errors: string[] = [];
    const clientes: typeof engajjiClientesTable.$inferInsert[] = [];

    rows.forEach((row, i) => {
      const nome = col(row, "nome", "name");
      const cpf = col(row, "cpf");
      const email = col(row, "email", "e-mail");

      if (!nome) { errors.push(`Linha ${i + 2}: campo "nome" obrigatório`); return; }
      if (!cpf) { errors.push(`Linha ${i + 2}: campo "cpf" obrigatório`); return; }
      if (!email) { errors.push(`Linha ${i + 2}: campo "email" obrigatório`); return; }

      const planoEngajjiMap: Record<string, string> = {
        "básico": "starter", "basico": "starter", "starter": "starter",
        "essencial": "growth", "growth": "growth",
        "premium": "professional", "professional": "professional",
        "black": "enterprise", "empresarial": "enterprise", "enterprise": "enterprise",
      };

      const rawPlanoEng = col(row, "planoengajji", "plano_engajji", "plano engajji", "planoeng").toLowerCase();
      const planoEngajji = planoEngajjiMap[rawPlanoEng] || rawPlanoEng || "starter";

      clientes.push({
        temosBolsaId: parseInt(col(row, "temosbolsaid", "temos_bolsa_id") || "0") || 0,
        nome,
        cpf,
        email,
        telefone: col(row, "telefone", "fone", "phone") || "(11) 99999-0000",
        cidade: col(row, "cidade", "city") || "São Paulo",
        estado: col(row, "estado", "uf", "state") || "SP",
        plano: col(row, "plano", "plan") || "Básico",
        planoEngajji,
        statusConta: col(row, "statusconta", "status_conta", "status") || "ativo",
      });
    });

    if (clientes.length === 0) {
      return res.status(400).json({ error: "Nenhum cliente válido encontrado", detalhes: errors });
    }

    const inseridos = await db
      .insert(engajjiClientesTable)
      .values(clientes)
      .onConflictDoNothing()
      .returning();

    res.json({
      inseridos: inseridos.length,
      total: rows.length,
      ignorados: rows.length - inseridos.length - errors.length,
      erros: errors,
      mensagem: `${inseridos.length} clientes importados para Engajji com sucesso!`,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Erro ao importar clientes para Engajji" });
  }
});

export default router;
