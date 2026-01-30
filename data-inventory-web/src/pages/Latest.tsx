import { useEffect, useMemo, useState } from "react";
import { apiGet, fmtBytes, fmtDate, API_BASE } from "../lib/api";
import type { LatestRun } from "../types";
import { Card, CardBody, CardHeader } from "../components/Card";
import { Table, Th, Td, Tr } from "../components/Table";
import { Search, Monitor } from "lucide-react";

export default function Latest({ onOpen }: { onOpen: (runId: string) => void }) {
  const [items, setItems] = useState<LatestRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState("");

  async function load() {
    setLoading(true);
    setErr(null);
    try {
      const data = await apiGet<LatestRun[]>(
        `/latest?search=${encodeURIComponent(q)}`
      );
      setItems(data);
    } catch (e: any) {
      setErr(e?.message ?? "Erro ao carregar");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch((e) => setErr(String(e?.message ?? e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    if (!q.trim()) return items;
    const qq = q.toLowerCase();
    return items.filter((x) =>
      [x.hostname, x.logged_user, x.os_caption, x.cpu_name, x.domain_name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(qq)
    );
  }, [items, q]);

  return (
    <div className="mx-auto max-w-7xl p-6">
      <div className="mb-4 text-xs text-slate-500">
        UI OK • API_BASE:{" "}
        <span className="font-mono">{API_BASE || "undefined"}</span>
      </div>

      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-slate-900 p-3 text-white">
            <Monitor />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">DataInventory</h1>
            <p className="text-sm text-slate-600">
              Estado atual (última coleta por máquina)
            </p>
          </div>
        </div>

        <button
          onClick={() => load().catch(() => {})}
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Atualizar
        </button>
      </div>

      <Card>
        <CardHeader
          title="Máquinas"
          right={
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Search className="h-4 w-4 text-slate-500" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar por hostname, usuário, SO..."
                className="w-72 max-w-[70vw] bg-transparent text-sm outline-none"
              />
            </div>
          }
        />
        <CardBody>
          {loading && <p className="text-sm text-slate-600">Carregando...</p>}

          {err && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3">
              <p className="text-sm font-semibold text-red-700">Erro</p>
              <p className="text-sm text-red-700">{err}</p>
              <p className="mt-2 text-xs text-slate-600">
                Confere <b>.env</b> (VITE_API_BASE_URL) e se o backend está rodando.
              </p>
            </div>
          )}

          {!loading && !err && filtered.length === 0 && (
            <p className="text-sm text-slate-600">Nenhum registro encontrado.</p>
          )}

          {!loading && !err && filtered.length > 0 && (
            <Table>
              <thead>
                <tr>
                  <Th>Coletado em</Th>
                  <Th>Hostname</Th>
                  <Th>Usuário</Th>
                  <Th className="max-w-[320px]">SO</Th>
                  <Th className="max-w-[320px]">CPU</Th>
                  <Th>RAM</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <Tr key={r.run_id}>
                    <Td>{fmtDate(r.collected_at)}</Td>
                    <Td>
                      <button
                        className="font-semibold text-slate-900 hover:underline"
                        onClick={() => onOpen(r.run_id)}
                      >
                        {r.hostname}
                      </button>
                      <div className="text-xs text-slate-500">
                        {r.domain_name ?? "-"}
                      </div>
                    </Td>
                    <Td>{r.logged_user ?? "-"}</Td>
                    <Td className="max-w-[320px] truncate">
                      {r.os_caption ?? "-"}
                    </Td>
                    <Td className="max-w-[320px] truncate">
                      {r.cpu_name ?? "-"}
                    </Td>
                    <Td>{fmtBytes(r.ram_bytes)}</Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
