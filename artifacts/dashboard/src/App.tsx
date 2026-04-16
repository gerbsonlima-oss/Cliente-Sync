import { useState, useEffect, useCallback } from "react";

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const API_BASE = `${BASE_URL}/api`;
const API_KEY = import.meta.env.VITE_API_KEY ?? "";

const authHeaders = (): Record<string, string> =>
  API_KEY ? { "X-API-Key": API_KEY } : {};

function downloadCSV(path: string, filename: string) {
  const sep = path.includes("?") ? "&" : "?";
  const url = `${API_BASE}${path}${API_KEY ? `${sep}api_key=${API_KEY}` : ""}`;
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
}

function fetchApi(path: string) {
  return fetch(`${API_BASE}${path}`, { headers: authHeaders() }).then(r => r.json());
}

function postApi(path: string, body?: object) {
  return fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: body ? JSON.stringify(body) : undefined,
  }).then(r => r.json());
}

function putApi(path: string, body: object) {
  return fetch(`${API_BASE}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(body),
  }).then(r => r.json());
}

type Cliente = {
  id: number;
  nome: string;
  cpf: string;
  email: string;
  telefone: string;
  cidade: string;
  estado: string;
  plano: string;
  criadoEm?: string;
  adicionadoEm?: string;
  planoEngajji?: string;
};

type Stat = { estado?: string; plano?: string; planoEngajji?: string; total: number };

type Stats = {
  totalClientes: number;
  porEstado: Stat[];
  porPlano: Stat[];
  porPlanoEngajji?: Stat[];
};

type SimStatus = {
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
};

const PLANO_COLORS: Record<string, string> = {
  "Básico": "#60a5fa",
  "Essencial": "#34d399",
  "Premium": "#fbbf24",
  "Black": "#a78bfa",
  "Empresarial": "#f87171",
  "starter": "#60a5fa",
  "growth": "#34d399",
  "professional": "#fbbf24",
  "enterprise": "#a78bfa",
};

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR");
}

function CountUp({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => { setDisplay(value); }, [value]);
  return <span>{display.toLocaleString("pt-BR")}</span>;
}

function StatCard({ title, value, sub, color }: { title: string; value: number | string; sub?: string; color?: string }) {
  return (
    <div style={{
      background: "white",
      borderRadius: 12,
      padding: "20px 24px",
      border: "1px solid hsl(220 15% 88%)",
      boxShadow: "0 1px 3px rgba(0,0,0,0.06)"
    }}>
      <div style={{ fontSize: 13, color: "#64748b", fontWeight: 500, marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 32, fontWeight: 700, color: color ?? "#1e293b" }}>
        {typeof value === "number" ? <CountUp value={value} /> : value}
      </div>
      {sub && <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function MiniBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
        <span style={{ fontWeight: 500 }}>{label}</span>
        <span style={{ color: "#64748b" }}>{value.toLocaleString("pt-BR")}</span>
      </div>
      <div style={{ height: 6, background: "#f1f5f9", borderRadius: 99 }}>
        <div style={{ height: 6, borderRadius: 99, background: color, width: `${pct}%`, transition: "width 0.5s ease" }} />
      </div>
    </div>
  );
}

function ClientTable({ clientes, type }: { clientes: Cliente[]; type: "tb" | "eng" }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
            <th style={{ padding: "8px 12px", textAlign: "left", fontWeight: 600, color: "#475569" }}>Nome</th>
            <th style={{ padding: "8px 12px", textAlign: "left", fontWeight: 600, color: "#475569" }}>Email</th>
            <th style={{ padding: "8px 12px", textAlign: "left", fontWeight: 600, color: "#475569" }}>Cidade/UF</th>
            <th style={{ padding: "8px 12px", textAlign: "left", fontWeight: 600, color: "#475569" }}>Plano TB</th>
            {type === "eng" && <th style={{ padding: "8px 12px", textAlign: "left", fontWeight: 600, color: "#475569" }}>Plano Engajji</th>}
            <th style={{ padding: "8px 12px", textAlign: "left", fontWeight: 600, color: "#475569" }}>Adicionado em</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((c, i) => (
            <tr key={c.id} style={{ borderBottom: "1px solid #f1f5f9", background: i % 2 === 0 ? "white" : "#fafbfc" }}>
              <td style={{ padding: "8px 12px", fontWeight: 500 }}>{c.nome}</td>
              <td style={{ padding: "8px 12px", color: "#64748b" }}>{c.email}</td>
              <td style={{ padding: "8px 12px" }}>{c.cidade}/{c.estado}</td>
              <td style={{ padding: "8px 12px" }}>
                <span style={{
                  background: PLANO_COLORS[c.plano] + "22",
                  color: PLANO_COLORS[c.plano],
                  borderRadius: 6,
                  padding: "2px 8px",
                  fontSize: 11,
                  fontWeight: 600
                }}>{c.plano}</span>
              </td>
              {type === "eng" && (
                <td style={{ padding: "8px 12px" }}>
                  <span style={{
                    background: PLANO_COLORS[c.planoEngajji ?? ""] + "22",
                    color: PLANO_COLORS[c.planoEngajji ?? ""],
                    borderRadius: 6,
                    padding: "2px 8px",
                    fontSize: 11,
                    fontWeight: 600
                  }}>{c.planoEngajji}</span>
                </td>
              )}
              <td style={{ padding: "8px 12px", color: "#94a3b8", fontSize: 12 }}>
                {formatDate(c.criadoEm ?? c.adicionadoEm ?? null)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {clientes.length === 0 && (
        <div style={{ padding: 32, textAlign: "center", color: "#94a3b8" }}>
          Nenhum cliente ainda. A simulação adicionará clientes automaticamente.
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<"overview" | "temos-bolsa" | "engajji" | "importar" | "config">("overview");
  const [tbStats, setTbStats] = useState<Stats | null>(null);
  const [engStats, setEngStats] = useState<Stats | null>(null);
  const [simStatus, setSimStatus] = useState<SimStatus | null>(null);
  const [tbClientes, setTbClientes] = useState<Cliente[]>([]);
  const [engClientes, setEngClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [resetLoading, setResetLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [csvData, setCsvData] = useState("");
  const [csvDestino, setCsvDestino] = useState<"temos-bolsa" | "engajji">("temos-bolsa");
  const [csvLoading, setCsvLoading] = useState(false);
  const [csvResult, setCsvResult] = useState<{ inseridos?: number; total?: number; erros?: string[]; mensagem?: string; error?: string } | null>(null);
  const [configEdit, setConfigEdit] = useState({
    engajjiIntervalMinutos: 2,
    engajjiQuantidadePorLote: 15,
    temosBolsaIntervalMinutos: 3,
    temosBolsaQuantidadePorLote: 10,
    simulacaoAtiva: true,
  });

  const fetchAll = useCallback(async () => {
    try {
      const [tb, eng, sim, tbC, engC] = await Promise.all([
        fetchApi("/temos-bolsa/stats"),
        fetchApi("/engajji/stats"),
        fetchApi("/simulation/status"),
        fetchApi("/temos-bolsa/clientes?page=1&limit=10"),
        fetchApi("/engajji/clientes?page=1&limit=10"),
      ]);
      setTbStats(tb);
      setEngStats(eng);
      setSimStatus(sim);
      if (tbC.data) setTbClientes(tbC.data);
      if (engC.data) setEngClientes(engC.data);
      setConfigEdit({
        engajjiIntervalMinutos: sim.engajjiIntervalMinutos,
        engajjiQuantidadePorLote: sim.engajjiQuantidadePorLote,
        temosBolsaIntervalMinutos: sim.temosBolsaIntervalMinutos,
        temosBolsaQuantidadePorLote: sim.temosBolsaQuantidadePorLote,
        simulacaoAtiva: sim.ativa,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 15000);
    return () => clearInterval(interval);
  }, [fetchAll]);

  const showMsg = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 3000);
  };

  const handleReset = async () => {
    if (!confirm("Tem certeza que deseja zerar a base Engajji?")) return;
    setResetLoading(true);
    try {
      const r = await postApi("/engajji/reset");
      showMsg(r.mensagem ?? "Base resetada!");
      await fetchAll();
    } finally { setResetLoading(false); }
  };

  const handleImport = async () => {
    setImportLoading(true);
    try {
      const r = await postApi("/engajji/importar", { quantidade: 20 });
      showMsg(r.mensagem ?? `${r.inseridos} clientes importados!`);
      await fetchAll();
    } finally { setImportLoading(false); }
  };

  const handleAdd = async () => {
    setAddLoading(true);
    try {
      const r = await postApi("/temos-bolsa/adicionar", { quantidade: 10 });
      showMsg(`${r.inseridos} novos clientes adicionados ao Temos Bolsa!`);
      await fetchAll();
    } finally { setAddLoading(false); }
  };

  const handleImportCsv = async () => {
    if (!csvData.trim()) { showMsg("Cole o CSV antes de importar."); return; }
    setCsvLoading(true);
    setCsvResult(null);
    try {
      const r = await postApi(`/import/${csvDestino}`, { csvData });
      setCsvResult(r);
      if (!r.error) await fetchAll();
    } catch {
      setCsvResult({ error: "Erro de conexão com a API." });
    } finally {
      setCsvLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    try {
      await putApi("/simulation/config", configEdit);
      showMsg("Configuração salva com sucesso!");
      await fetchAll();
    } catch (e) { showMsg("Erro ao salvar configuração."); }
  };

  const conversionRate = tbStats && engStats
    ? tbStats.totalClientes > 0
      ? ((engStats.totalClientes / tbStats.totalClientes) * 100).toFixed(1)
      : "0.0"
    : "—";

  const TABS = [
    { key: "overview", label: "Visão Geral" },
    { key: "temos-bolsa", label: "Temos Bolsa" },
    { key: "engajji", label: "Engajji" },
    { key: "importar", label: "Importar CSV" },
    { key: "config", label: "Configurações" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      {/* Header */}
      <div style={{ background: "white", borderBottom: "1px solid #e2e8f0", padding: "0 32px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 8,
                  background: "linear-gradient(135deg, #3b82f6, #6366f1)",
                  display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 16
                }}>S</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 17, color: "#1e293b" }}>Dashboard de Simulação</div>
                  <div style={{ fontSize: 12, color: "#94a3b8" }}>Temos Bolsa → Engajji</div>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {simStatus && (
                <div style={{
                  display: "flex", alignItems: "center", gap: 6,
                  background: simStatus.ativa ? "#dcfce7" : "#fef2f2",
                  color: simStatus.ativa ? "#16a34a" : "#dc2626",
                  borderRadius: 20, padding: "4px 12px", fontSize: 12, fontWeight: 600
                }}>
                  <div style={{
                    width: 7, height: 7, borderRadius: 50,
                    background: simStatus.ativa ? "#22c55e" : "#ef4444",
                    animation: simStatus.ativa ? "pulse 2s infinite" : "none"
                  }} />
                  {simStatus.ativa ? "Simulação Ativa" : "Simulação Pausada"}
                </div>
              )}
              <button
                onClick={fetchAll}
                style={{
                  background: "#3b82f6", color: "white", border: "none",
                  borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600,
                  cursor: "pointer"
                }}
              >↻ Atualizar</button>
            </div>
          </div>
          {/* Tabs */}
          <div style={{ display: "flex", gap: 0, borderTop: "1px solid #f1f5f9" }}>
            {TABS.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key as typeof tab)}
                style={{
                  background: "none", border: "none", cursor: "pointer",
                  padding: "12px 20px", fontSize: 14, fontWeight: 600,
                  color: tab === t.key ? "#3b82f6" : "#64748b",
                  borderBottom: tab === t.key ? "2px solid #3b82f6" : "2px solid transparent",
                  transition: "all 0.15s"
                }}
              >{t.label}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Notification */}
      {msg && (
        <div style={{
          position: "fixed", top: 20, right: 20, background: "#1e293b", color: "white",
          borderRadius: 10, padding: "12px 20px", fontSize: 14, zIndex: 9999,
          boxShadow: "0 4px 20px rgba(0,0,0,0.15)"
        }}>{msg}</div>
      )}

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 32px" }}>
        {loading && <div style={{ textAlign: "center", color: "#94a3b8", padding: 60 }}>Carregando dados...</div>}

        {/* OVERVIEW TAB */}
        {!loading && tab === "overview" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
              <StatCard title="Clientes Temos Bolsa" value={tbStats?.totalClientes ?? 0} sub="Total cadastrado" color="#3b82f6" />
              <StatCard title="Clientes Engajji" value={engStats?.totalClientes ?? 0} sub="Total migrado" color="#22c55e" />
              <StatCard title="Taxa de Conversão" value={`${conversionRate}%`} sub="TB → Engajji" color="#f59e0b" />
              <StatCard title="Restam para Migrar" value={(tbStats?.totalClientes ?? 0) - (engStats?.totalClientes ?? 0)} sub="Clientes não migrados" color="#8b5cf6" />
            </div>

            {/* Progress bar */}
            <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #e2e8f0", marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontWeight: 600, color: "#1e293b" }}>Progresso da Migração</span>
                <span style={{ color: "#64748b", fontSize: 14 }}>
                  {engStats?.totalClientes ?? 0} / {tbStats?.totalClientes ?? 0}
                </span>
              </div>
              <div style={{ height: 10, background: "#f1f5f9", borderRadius: 99 }}>
                <div style={{
                  height: 10, borderRadius: 99,
                  background: "linear-gradient(to right, #22c55e, #3b82f6)",
                  width: `${tbStats?.totalClientes ? ((engStats?.totalClientes ?? 0) / tbStats.totalClientes) * 100 : 0}%`,
                  transition: "width 0.8s ease"
                }} />
              </div>
            </div>

            {/* Simulação status */}
            {simStatus && (
              <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #e2e8f0", marginBottom: 24 }}>
                <div style={{ fontWeight: 600, color: "#1e293b", marginBottom: 16 }}>Status da Simulação Automática</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div style={{ background: "#eff6ff", borderRadius: 8, padding: 16 }}>
                    <div style={{ fontSize: 12, color: "#3b82f6", fontWeight: 600, marginBottom: 4 }}>TEMOS BOLSA → novos clientes</div>
                    <div style={{ fontSize: 13, color: "#1e293b" }}>
                      A cada <b>{simStatus.temosBolsaIntervalMinutos} min</b> adiciona <b>{simStatus.temosBolsaQuantidadePorLote} clientes</b>
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 8 }}>
                      Última execução: {formatDate(simStatus.ultimaExecucaoTemosBolsa)}
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>
                      Próxima: {formatDate(simStatus.proximaExecucaoTemosBolsa)}
                    </div>
                  </div>
                  <div style={{ background: "#f0fdf4", borderRadius: 8, padding: 16 }}>
                    <div style={{ fontSize: 12, color: "#22c55e", fontWeight: 600, marginBottom: 4 }}>ENGAJJI ← migração automática</div>
                    <div style={{ fontSize: 13, color: "#1e293b" }}>
                      A cada <b>{simStatus.engajjiIntervalMinutos} min</b> migra <b>{simStatus.engajjiQuantidadePorLote} clientes</b>
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 8 }}>
                      Última execução: {formatDate(simStatus.ultimaExecucaoEngajji)}
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>
                      Próxima: {formatDate(simStatus.proximaExecucaoEngajji)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Charts side by side */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #e2e8f0" }}>
                <div style={{ fontWeight: 600, color: "#1e293b", marginBottom: 16 }}>Temos Bolsa — Por Estado</div>
                {(tbStats?.porEstado ?? []).slice(0, 8).map(s => (
                  <MiniBar
                    key={s.estado}
                    label={s.estado ?? ""}
                    value={s.total}
                    max={tbStats?.porEstado[0]?.total ?? 1}
                    color="#3b82f6"
                  />
                ))}
              </div>
              <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #e2e8f0" }}>
                <div style={{ fontWeight: 600, color: "#1e293b", marginBottom: 16 }}>Engajji — Por Plano</div>
                {(engStats?.porPlanoEngajji ?? []).length > 0 ? (
                  (engStats?.porPlanoEngajji ?? []).map(s => (
                    <MiniBar
                      key={s.planoEngajji}
                      label={s.planoEngajji ?? ""}
                      value={s.total}
                      max={engStats?.porPlanoEngajji?.[0]?.total ?? 1}
                      color={PLANO_COLORS[s.planoEngajji ?? ""] ?? "#6366f1"}
                    />
                  ))
                ) : (
                  <div style={{ color: "#94a3b8", fontSize: 13, textAlign: "center", padding: 20 }}>
                    A simulação adicionará dados em breve...
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TEMOS BOLSA TAB */}
        {!loading && tab === "temos-bolsa" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b" }}>
                Base Temos Bolsa — {tbStats?.totalClientes.toLocaleString("pt-BR")} clientes
              </h2>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={() => downloadCSV("/export/temos-bolsa", `temos-bolsa-${new Date().toISOString().slice(0,10)}.csv`)}
                  style={{
                    background: "#f0fdf4", color: "#16a34a", border: "1px solid #bbf7d0",
                    borderRadius: 8, padding: "10px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer"
                  }}
                >⬇ Exportar CSV</button>
                <button
                  onClick={handleAdd}
                  disabled={addLoading}
                  style={{
                    background: "#3b82f6", color: "white", border: "none",
                    borderRadius: 8, padding: "10px 18px", fontSize: 13, fontWeight: 600,
                    cursor: addLoading ? "not-allowed" : "pointer", opacity: addLoading ? 0.7 : 1
                  }}
                >
                  {addLoading ? "Adicionando..." : "+ Adicionar 10 Clientes"}
                </button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
              <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #e2e8f0" }}>
                <div style={{ fontWeight: 600, marginBottom: 12 }}>Por Estado</div>
                {(tbStats?.porEstado ?? []).slice(0, 10).map(s => (
                  <MiniBar key={s.estado} label={s.estado ?? ""} value={s.total} max={tbStats?.porEstado[0]?.total ?? 1} color="#3b82f6" />
                ))}
              </div>
              <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #e2e8f0" }}>
                <div style={{ fontWeight: 600, marginBottom: 12 }}>Por Plano</div>
                {(tbStats?.porPlano ?? []).map(s => (
                  <MiniBar key={s.plano} label={s.plano ?? ""} value={s.total} max={tbStats?.porPlano[0]?.total ?? 1} color={PLANO_COLORS[s.plano ?? ""] ?? "#60a5fa"} />
                ))}
              </div>
            </div>

            <div style={{ background: "white", borderRadius: 12, border: "1px solid #e2e8f0", overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid #f1f5f9", fontWeight: 600, color: "#1e293b" }}>
                Últimos 10 Clientes Cadastrados
              </div>
              <ClientTable clientes={tbClientes} type="tb" />
            </div>
          </div>
        )}

        {/* ENGAJJI TAB */}
        {!loading && tab === "engajji" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b" }}>
                Base Engajji — {engStats?.totalClientes.toLocaleString("pt-BR")} clientes
              </h2>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={() => downloadCSV("/export/engajji", `engajji-${new Date().toISOString().slice(0,10)}.csv`)}
                  style={{
                    background: "#f0fdf4", color: "#16a34a", border: "1px solid #bbf7d0",
                    borderRadius: 8, padding: "10px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer"
                  }}
                >⬇ Exportar CSV</button>
                <button
                  onClick={handleImport}
                  disabled={importLoading}
                  style={{
                    background: "#22c55e", color: "white", border: "none",
                    borderRadius: 8, padding: "10px 18px", fontSize: 13, fontWeight: 600,
                    cursor: importLoading ? "not-allowed" : "pointer", opacity: importLoading ? 0.7 : 1
                  }}
                >
                  {importLoading ? "Importando..." : "↓ Importar 20 Agora"}
                </button>
                <button
                  onClick={handleReset}
                  disabled={resetLoading}
                  style={{
                    background: "#fee2e2", color: "#dc2626", border: "none",
                    borderRadius: 8, padding: "10px 18px", fontSize: 13, fontWeight: 600,
                    cursor: resetLoading ? "not-allowed" : "pointer", opacity: resetLoading ? 0.7 : 1
                  }}
                >
                  {resetLoading ? "Resetando..." : "⚠ Reset da Base"}
                </button>
              </div>
            </div>

            {engStats && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
                <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #e2e8f0" }}>
                  <div style={{ fontWeight: 600, marginBottom: 12 }}>Por Plano Engajji</div>
                  {(engStats.porPlanoEngajji ?? []).length > 0 ? (
                    (engStats.porPlanoEngajji ?? []).map(s => (
                      <MiniBar key={s.planoEngajji} label={s.planoEngajji ?? ""} value={s.total} max={(engStats.porPlanoEngajji ?? [])[0]?.total ?? 1} color={PLANO_COLORS[s.planoEngajji ?? ""] ?? "#6366f1"} />
                    ))
                  ) : <div style={{ color: "#94a3b8", fontSize: 13 }}>Sem dados ainda</div>}
                </div>
                <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #e2e8f0" }}>
                  <div style={{ fontWeight: 600, marginBottom: 12 }}>Por Estado</div>
                  {(engStats.porEstado ?? []).slice(0, 8).map(s => (
                    <MiniBar key={s.estado} label={s.estado ?? ""} value={s.total} max={engStats.porEstado[0]?.total ?? 1} color="#22c55e" />
                  ))}
                </div>
              </div>
            )}

            <div style={{ background: "white", borderRadius: 12, border: "1px solid #e2e8f0", overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid #f1f5f9", fontWeight: 600, color: "#1e293b" }}>
                Últimos 10 Clientes Migrados
              </div>
              <ClientTable clientes={engClientes} type="eng" />
            </div>
          </div>
        )}

        {/* IMPORTAR CSV TAB */}
        {!loading && tab === "importar" && (
          <div style={{ maxWidth: 760 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 6 }}>Importar Clientes via CSV</h2>
            <p style={{ color: "#64748b", fontSize: 14, marginBottom: 24 }}>
              Cole um CSV com seus próprios dados de clientes para adicioná-los diretamente à base desejada.
            </p>

            {/* Destino */}
            <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #e2e8f0", marginBottom: 16 }}>
              <div style={{ fontWeight: 600, color: "#1e293b", marginBottom: 12 }}>1. Destino da importação</div>
              <div style={{ display: "flex", gap: 12 }}>
                {[
                  { key: "temos-bolsa", label: "Temos Bolsa", color: "#3b82f6", bg: "#eff6ff" },
                  { key: "engajji", label: "Engajji", color: "#22c55e", bg: "#f0fdf4" },
                ].map(({ key, label, color, bg }) => (
                  <button
                    key={key}
                    onClick={() => setCsvDestino(key as "temos-bolsa" | "engajji")}
                    style={{
                      flex: 1, padding: "14px 20px", borderRadius: 10, cursor: "pointer",
                      border: csvDestino === key ? `2px solid ${color}` : "2px solid #e2e8f0",
                      background: csvDestino === key ? bg : "white",
                      color: csvDestino === key ? color : "#64748b",
                      fontWeight: 700, fontSize: 14, transition: "all 0.15s"
                    }}
                  >{label}</button>
                ))}
              </div>
            </div>

            {/* Formato */}
            <div style={{ background: "#fffbeb", borderRadius: 12, padding: 20, border: "1px solid #fde68a", marginBottom: 16 }}>
              <div style={{ fontWeight: 600, color: "#92400e", marginBottom: 8 }}>2. Formato esperado (cabeçalho obrigatório)</div>
              <div style={{ fontFamily: "monospace", fontSize: 12, color: "#78350f", lineHeight: 1.7 }}>
                {csvDestino === "temos-bolsa" ? (
                  <>
                    <div style={{ fontWeight: 700 }}>Campos obrigatórios: nome, cpf, email</div>
                    <div>Campos opcionais: telefone, cidade, estado, cep, endereco, dataNascimento, genero, rendaMensal, statusConta, plano</div>
                    <br />
                    <div>nome,cpf,email,telefone,cidade,estado,plano</div>
                    <div>João Silva,123.456.789-00,joao@email.com,(11) 91234-5678,São Paulo,SP,Premium</div>
                    <div>Maria Santos,987.654.321-00,maria@email.com,(21) 98765-4321,Rio de Janeiro,RJ,Básico</div>
                  </>
                ) : (
                  <>
                    <div style={{ fontWeight: 700 }}>Campos obrigatórios: nome, cpf, email</div>
                    <div>Campos opcionais: telefone, cidade, estado, plano, planoEngajji (starter/growth/professional/enterprise), statusConta</div>
                    <br />
                    <div>nome,cpf,email,telefone,cidade,estado,plano,planoEngajji</div>
                    <div>João Silva,123.456.789-00,joao@email.com,(11) 91234-5678,São Paulo,SP,Premium,professional</div>
                    <div>Maria Santos,987.654.321-00,maria@email.com,(21) 98765-4321,Rio de Janeiro,RJ,Básico,starter</div>
                  </>
                )}
              </div>
            </div>

            {/* Textarea */}
            <div style={{ background: "white", borderRadius: 12, padding: 20, border: "1px solid #e2e8f0", marginBottom: 16 }}>
              <div style={{ fontWeight: 600, color: "#1e293b", marginBottom: 10 }}>3. Cole o CSV aqui</div>
              <textarea
                value={csvData}
                onChange={e => { setCsvData(e.target.value); setCsvResult(null); }}
                placeholder={`nome,cpf,email,telefone,cidade,estado,plano\nJoão Silva,123.456.789-00,joao@email.com,(11) 91234-5678,São Paulo,SP,Premium`}
                rows={12}
                style={{
                  width: "100%", fontFamily: "monospace", fontSize: 13, padding: "12px 14px",
                  border: "1px solid #d1d5db", borderRadius: 8, resize: "vertical", outline: "none",
                  color: "#1e293b", lineHeight: 1.6, boxSizing: "border-box",
                  background: "#fafafa"
                }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12, gap: 12 }}>
                <button
                  onClick={() => { setCsvData(""); setCsvResult(null); }}
                  style={{
                    background: "none", border: "1px solid #e2e8f0", color: "#64748b",
                    borderRadius: 8, padding: "10px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer"
                  }}
                >Limpar</button>
                <button
                  onClick={handleImportCsv}
                  disabled={csvLoading || !csvData.trim()}
                  style={{
                    background: csvDestino === "temos-bolsa" ? "#3b82f6" : "#22c55e",
                    color: "white", border: "none", borderRadius: 8,
                    padding: "10px 28px", fontSize: 14, fontWeight: 700,
                    cursor: csvLoading || !csvData.trim() ? "not-allowed" : "pointer",
                    opacity: csvLoading || !csvData.trim() ? 0.6 : 1
                  }}
                >
                  {csvLoading ? "Importando..." : `↑ Importar para ${csvDestino === "temos-bolsa" ? "Temos Bolsa" : "Engajji"}`}
                </button>
              </div>
            </div>

            {/* Resultado */}
            {csvResult && (
              <div style={{
                borderRadius: 12, padding: 20, border: "1px solid",
                borderColor: csvResult.error ? "#fecaca" : "#bbf7d0",
                background: csvResult.error ? "#fef2f2" : "#f0fdf4"
              }}>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10, color: csvResult.error ? "#dc2626" : "#16a34a" }}>
                  {csvResult.error ? "Erro na importação" : "Importação concluída!"}
                </div>
                {csvResult.error ? (
                  <div style={{ color: "#dc2626", fontSize: 13 }}>{csvResult.error}</div>
                ) : (
                  <>
                    <div style={{ display: "flex", gap: 24, marginBottom: 12 }}>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 28, fontWeight: 700, color: "#16a34a" }}>{csvResult.inseridos}</div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>inseridos</div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 28, fontWeight: 700, color: "#f59e0b" }}>{(csvResult.total ?? 0) - (csvResult.inseridos ?? 0)}</div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>ignorados (duplicados ou inválidos)</div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 28, fontWeight: 700, color: "#64748b" }}>{csvResult.total}</div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>total no CSV</div>
                      </div>
                    </div>
                    {(csvResult.erros ?? []).length > 0 && (
                      <div style={{ borderTop: "1px solid #bbf7d0", paddingTop: 10 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: "#64748b", marginBottom: 6 }}>Detalhes dos erros:</div>
                        {(csvResult.erros ?? []).map((e, i) => (
                          <div key={i} style={{ fontSize: 12, color: "#ef4444", fontFamily: "monospace" }}>{e}</div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* CONFIG TAB */}
        {!loading && tab === "config" && (
          <div style={{ maxWidth: 600 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 20 }}>Configurações da Simulação</h2>
            <div style={{ background: "white", borderRadius: 12, padding: 24, border: "1px solid #e2e8f0" }}>
              <label style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, cursor: "pointer" }}>
                <div style={{ position: "relative" }}>
                  <input
                    type="checkbox"
                    checked={configEdit.simulacaoAtiva}
                    onChange={e => setConfigEdit(p => ({ ...p, simulacaoAtiva: e.target.checked }))}
                    style={{ width: 40, height: 20, cursor: "pointer" }}
                  />
                </div>
                <span style={{ fontWeight: 600 }}>Simulação ativa</span>
              </label>

              {[
                { label: "Intervalo Engajji (minutos)", key: "engajjiIntervalMinutos", min: 0.5, step: 0.5 },
                { label: "Qtd por lote — Engajji", key: "engajjiQuantidadePorLote", min: 1, step: 1 },
                { label: "Intervalo Temos Bolsa (minutos)", key: "temosBolsaIntervalMinutos", min: 0.5, step: 0.5 },
                { label: "Qtd por lote — Temos Bolsa", key: "temosBolsaQuantidadePorLote", min: 1, step: 1 },
              ].map(({ label, key, min, step }) => (
                <div key={key} style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", fontWeight: 500, color: "#374151", marginBottom: 6, fontSize: 14 }}>{label}</label>
                  <input
                    type="number"
                    min={min}
                    step={step}
                    value={(configEdit as any)[key]}
                    onChange={e => setConfigEdit(p => ({ ...p, [key]: parseFloat(e.target.value) }))}
                    style={{
                      width: "100%", padding: "10px 12px", border: "1px solid #d1d5db",
                      borderRadius: 8, fontSize: 14, outline: "none"
                    }}
                  />
                </div>
              ))}

              <button
                onClick={handleSaveConfig}
                style={{
                  background: "#3b82f6", color: "white", border: "none",
                  borderRadius: 8, padding: "12px 24px", fontSize: 14, fontWeight: 600,
                  cursor: "pointer", width: "100%"
                }}
              >Salvar Configuração</button>
            </div>

            <div style={{ marginTop: 20, background: "#eff6ff", borderRadius: 12, padding: 20, border: "1px solid #bfdbfe" }}>
              <div style={{ fontWeight: 700, color: "#1e40af", marginBottom: 12, fontSize: 15 }}>Credenciais de Acesso à API</div>

              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 12, color: "#3b82f6", fontWeight: 600, marginBottom: 4 }}>BASE URL</div>
                <div style={{
                  fontFamily: "monospace", fontSize: 13, background: "white",
                  padding: "8px 12px", borderRadius: 6, border: "1px solid #bfdbfe", color: "#1e293b",
                  wordBreak: "break-all"
                }}>{window.location.origin}/api</div>
              </div>

              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 12, color: "#3b82f6", fontWeight: 600, marginBottom: 4 }}>API KEY</div>
                <div style={{
                  fontFamily: "monospace", fontSize: 13, background: "white",
                  padding: "8px 12px", borderRadius: 6, border: "1px solid #bfdbfe", color: "#1e293b",
                  wordBreak: "break-all"
                }}>{API_KEY || "(ver variável de ambiente API_KEY)"}</div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: "#3b82f6", fontWeight: 600, marginBottom: 6 }}>COMO USAR (escolha um método)</div>
                {[
                  "Header:  X-API-Key: <sua-chave>",
                  "Header:  Authorization: Bearer <sua-chave>",
                  "Query:   ?api_key=<sua-chave>",
                ].map(e => (
                  <div key={e} style={{ fontFamily: "monospace", fontSize: 12, color: "#1e40af", padding: "3px 0" }}>{e}</div>
                ))}
              </div>

              <div style={{ borderTop: "1px solid #bfdbfe", paddingTop: 12 }}>
                <div style={{ fontSize: 12, color: "#3b82f6", fontWeight: 600, marginBottom: 6 }}>ENDPOINTS DISPONÍVEIS</div>
                {[
                  "GET  /api/temos-bolsa/clientes?page=1&limit=50",
                  "GET  /api/temos-bolsa/clientes/:id",
                  "GET  /api/temos-bolsa/stats",
                  "POST /api/temos-bolsa/adicionar  { \"quantidade\": N }",
                  "GET  /api/export/temos-bolsa  → download CSV",
                  "",
                  "GET  /api/engajji/clientes?page=1&limit=50",
                  "GET  /api/engajji/clientes/:id",
                  "GET  /api/engajji/stats",
                  "POST /api/engajji/importar  { \"quantidade\": N }",
                  "POST /api/engajji/reset",
                  "GET  /api/export/engajji  → download CSV",
                  "",
                  "GET  /api/simulation/status",
                  "PUT  /api/simulation/config",
                  "GET  /api/healthz  (sem autenticação)",
                ].map((e, i) => (
                  <div key={i} style={{
                    fontFamily: "monospace", fontSize: 12,
                    color: e === "" ? "transparent" : "#1e40af",
                    padding: "2px 0",
                    height: e === "" ? 8 : undefined
                  }}>{e}</div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
