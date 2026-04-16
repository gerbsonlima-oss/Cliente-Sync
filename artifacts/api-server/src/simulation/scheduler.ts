import { db, temosBolsaClientesTable, engajjiClientesTable, simulationConfigTable } from "@workspace/db";
import { notInArray, sql, count } from "drizzle-orm";
import { gerarCliente, gerarClienteEngajji } from "../data/brasileiros";
import { logger } from "../lib/logger";

interface SimulationStatus {
  ativa: boolean;
  ultimaExecucaoEngajji: string | null;
  ultimaExecucaoTemosBolsa: string | null;
  proximaExecucaoEngajji: string | null;
  proximaExecucaoTemosBolsa: string | null;
  totalClientesTemosBolsa: number;
  totalClientesEngajji: number;
  engajjiIntervalMinutos: number;
  engajjiQuantidadePorLote: number;
  temosBolsaIntervalMinutos: number;
  temosBolsaQuantidadePorLote: number;
}

const status: SimulationStatus = {
  ativa: false,
  ultimaExecucaoEngajji: null,
  ultimaExecucaoTemosBolsa: null,
  proximaExecucaoEngajji: null,
  proximaExecucaoTemosBolsa: null,
  totalClientesTemosBolsa: 0,
  totalClientesEngajji: 0,
  engajjiIntervalMinutos: 2,
  engajjiQuantidadePorLote: 15,
  temosBolsaIntervalMinutos: 3,
  temosBolsaQuantidadePorLote: 10,
};

let engajjiTimer: NodeJS.Timeout | null = null;
let temosBolsaTimer: NodeJS.Timeout | null = null;
let reloadPending = false;

async function loadConfig(): Promise<void> {
  try {
    const configs = await db.select().from(simulationConfigTable);
    const map: Record<string, string> = {};
    for (const c of configs) map[c.chave] = c.valor;

    status.engajjiIntervalMinutos = parseFloat(map["engajji_interval_minutos"] ?? "2");
    status.engajjiQuantidadePorLote = parseInt(map["engajji_quantidade_por_lote"] ?? "15");
    status.temosBolsaIntervalMinutos = parseFloat(map["temos_bolsa_interval_minutos"] ?? "3");
    status.temosBolsaQuantidadePorLote = parseInt(map["temos_bolsa_quantidade_por_lote"] ?? "10");
    status.ativa = (map["simulacao_ativa"] ?? "true") !== "false";
  } catch (err) {
    logger.error(err, "Erro ao carregar config da simulação");
  }
}

async function updateCounts(): Promise<void> {
  try {
    const [tb, eng] = await Promise.all([
      db.select({ count: count() }).from(temosBolsaClientesTable),
      db.select({ count: count() }).from(engajjiClientesTable),
    ]);
    status.totalClientesTemosBolsa = tb[0].count;
    status.totalClientesEngajji = eng[0].count;
  } catch (_) {}
}

async function runEngajjiImport(): Promise<void> {
  if (!status.ativa) return;
  try {
    const jaImportados = await db.select({ id: engajjiClientesTable.temosBolsaId }).from(engajjiClientesTable);
    const idsImportados = jaImportados.map(r => r.temosBolsaId);

    let candidatos;
    if (idsImportados.length === 0) {
      candidatos = await db.select().from(temosBolsaClientesTable)
        .orderBy(sql`RANDOM()`).limit(status.engajjiQuantidadePorLote);
    } else {
      candidatos = await db.select().from(temosBolsaClientesTable)
        .where(notInArray(temosBolsaClientesTable.id, idsImportados))
        .orderBy(sql`RANDOM()`).limit(status.engajjiQuantidadePorLote);
    }

    if (candidatos.length > 0) {
      const novos = candidatos.map(c => gerarClienteEngajji(c));
      await db.insert(engajjiClientesTable).values(novos);
      logger.info({ quantidade: candidatos.length }, "Clientes importados para Engajji");
    } else {
      logger.info("Todos os clientes do Temos Bolsa já foram importados para o Engajji");
    }

    status.ultimaExecucaoEngajji = new Date().toISOString();
    await updateCounts();
  } catch (err) {
    logger.error(err, "Erro na importação automática para Engajji");
  }
}

async function runTemosBolsaAdd(): Promise<void> {
  if (!status.ativa) return;
  try {
    const novos = [];
    for (let i = 0; i < status.temosBolsaQuantidadePorLote; i++) {
      novos.push(gerarCliente());
    }
    await db.insert(temosBolsaClientesTable).values(novos);
    logger.info({ quantidade: novos.length }, "Novos clientes adicionados ao Temos Bolsa");
    status.ultimaExecucaoTemosBolsa = new Date().toISOString();
    await updateCounts();
  } catch (err) {
    logger.error(err, "Erro ao adicionar clientes ao Temos Bolsa");
  }
}

function scheduleEngajji(): void {
  if (engajjiTimer) clearTimeout(engajjiTimer);
  const ms = status.engajjiIntervalMinutos * 60 * 1000;
  const next = new Date(Date.now() + ms).toISOString();
  status.proximaExecucaoEngajji = next;
  engajjiTimer = setTimeout(async () => {
    await runEngajjiImport();
    scheduleEngajji();
  }, ms);
}

function scheduleTemosBolsa(): void {
  if (temosBolsaTimer) clearTimeout(temosBolsaTimer);
  const ms = status.temosBolsaIntervalMinutos * 60 * 1000;
  const next = new Date(Date.now() + ms).toISOString();
  status.proximaExecucaoTemosBolsa = next;
  temosBolsaTimer = setTimeout(async () => {
    await runTemosBolsaAdd();
    scheduleTemosBolsa();
  }, ms);
}

export function scheduleReload(): void {
  if (reloadPending) return;
  reloadPending = true;
  setTimeout(async () => {
    reloadPending = false;
    await loadConfig();
    scheduleEngajji();
    scheduleTemosBolsa();
  }, 1000);
}

export function getSimulationStatus(): SimulationStatus {
  return { ...status };
}

export async function startScheduler(): Promise<void> {
  await loadConfig();
  await updateCounts();

  await db.insert(simulationConfigTable).values({ chave: "simulacao_ativa", valor: "true" })
    .onConflictDoNothing();
  await db.insert(simulationConfigTable).values({ chave: "engajji_interval_minutos", valor: "2" })
    .onConflictDoNothing();
  await db.insert(simulationConfigTable).values({ chave: "engajji_quantidade_por_lote", valor: "15" })
    .onConflictDoNothing();
  await db.insert(simulationConfigTable).values({ chave: "temos_bolsa_interval_minutos", valor: "3" })
    .onConflictDoNothing();
  await db.insert(simulationConfigTable).values({ chave: "temos_bolsa_quantidade_por_lote", valor: "10" })
    .onConflictDoNothing();

  scheduleEngajji();
  scheduleTemosBolsa();

  logger.info({
    engajjiInterval: status.engajjiIntervalMinutos,
    temosBolsaInterval: status.temosBolsaIntervalMinutos,
  }, "Simulação automática iniciada");
}
