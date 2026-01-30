import { useEffect, useState } from "react";
import { apiGet, fmtBytes, fmtDate } from "../lib/api";
import type {
  DiskRow,
  DriverRow,
  NetRow,
  PeripheralRow,
  RunDetail,
  SoftwareRow,
} from "../types";
import { Card, CardBody, CardHeader } from "../components/Card";
import { Table, Th, Td, Tr } from "../components/Table";
import { ArrowLeft } from "lucide-react";

type Props = {
  runId: string;
  onBack: () => void;
};

export default function Run({ runId, onBack }: Props) {
  const [detail, setDetail] = useState<RunDetail | null>(null);
  const [disks, setDisks] = useState<DiskRow[]>([]);
  const [net, setNet] = useState<NetRow[]>([]);
  const [software, setSoftware] = useState<SoftwareRow[]>([]);
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [pnp, setPnp] = useState<PeripheralRow[]>([]);

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setErr(null);

    try {
      const id = encodeURIComponent(runId);

      const [d, a, b, c, e, f] = await Promise.all([
        apiGet<RunDetail>(`/runs/${id}`),
        apiGet<DiskRow[]>(`/runs/${id}/disks`),
        apiGet<NetRow[]>(`/runs/${id}/network`),
        apiGet<SoftwareRow[]>(`/runs/${id}/software`),
        apiGet<DriverRow[]>(`/runs/${id}/drivers`),
        apiGet<PeripheralRow[]>(`/runs/${id}/peripherals`),
      ]);

      setDetail(d);
      setDisks(a);
      setNet(b);
      setSoftware(c);
      setDrivers(e);
      setPnp(f);
    } catch (e: any) {
      setErr(e?.message ?? "Erro ao carregar detalhes");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch((e) => setErr(String(e?.message ?? e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId]);

  return (
    <div className="mx-auto max-w-7xl p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </button>

        <button
          onClick={() => load().catch(() => {})}
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Atualizar
        </button>
      </div>

      {loading && <p className="text-sm text-slate-600">Carregando...</p>}

      {err && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3">
          <p className="text-sm font-semibold text-red-700">Erro</p>
          <p className="text-sm text-red-700">{err}</p>
        </div>
      )}

      {!loading && !err && detail && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title={`Run • ${detail.hostname}`}
              right={
                <span className="text-xs text-slate-500">
                  {fmtDate(detail.collected_at)}
                </span>
              }
            />
            <CardBody>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="rounded-xl border border-slate-200 p-4 text-sm text-slate-800">
                  <div className="mb-2 font-semibold">Sistema</div>
                  <div><b>Usuário:</b> {detail.logged_user ?? "-"}</div>
                  <div><b>Domínio:</b> {detail.domain_name ?? "-"}</div>
                  <div><b>SO:</b> {detail.os_caption ?? "-"}</div>
                  <div><b>RAM:</b> {fmtBytes(detail.ram_bytes)}</div>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 text-sm text-slate-800">
                  <div className="mb-2 font-semibold">Hardware</div>
                  <div><b>Fabricante:</b> {detail.manufacturer ?? "-"}</div>
                  <div><b>Modelo:</b> {detail.model ?? "-"}</div>
                  <div><b>BIOS:</b> {detail.bios_serial ?? "-"}</div>
                  <div><b>CPU:</b> {detail.cpu_name ?? "-"}</div>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 text-sm text-slate-800">
                  <div className="mb-2 font-semibold">Agente</div>
                  <div><b>Versão:</b> {detail.agent_version ?? "-"}</div>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={`Discos (${disks.length})`} />
            <CardBody>
              <Table>
                <thead>
                  <tr>
                    <Th>Drive</Th>
                    <Th>Tamanho</Th>
                    <Th>Livre</Th>
                    <Th>FS</Th>
                  </tr>
                </thead>
                <tbody>
                  {disks.map((d, i) => (
                    <Tr key={`${d.device_id}-${i}`}>
                      <Td>{d.device_id}</Td>
                      <Td>{fmtBytes(d.size_bytes)}</Td>
                      <Td>{fmtBytes(d.free_bytes)}</Td>
                      <Td>{d.file_system ?? "-"}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={`Rede (${net.length})`} />
            <CardBody>
              <Table>
                <thead>
                  <tr>
                    <Th>Descrição</Th>
                    <Th>MAC</Th>
                    <Th>IP</Th>
                    <Th>Gateway</Th>
                  </tr>
                </thead>
                <tbody>
                  {net.map((n, i) => (
                    <Tr key={`${n.mac_address ?? "net"}-${i}`}>
                      <Td className="max-w-[420px] truncate">{n.description ?? "-"}</Td>
                      <Td>{n.mac_address ?? "-"}</Td>
                      <Td className="max-w-[320px] truncate">{n.ip_address ?? "-"}</Td>
                      <Td className="max-w-[320px] truncate">{n.gateway ?? "-"}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={`Software (${software.length})`} />
            <CardBody>
              <Table>
                <thead>
                  <tr>
                    <Th>Nome</Th>
                    <Th>Versão</Th>
                    <Th>Publisher</Th>
                    <Th>Instalação</Th>
                  </tr>
                </thead>
                <tbody>
                  {software.map((s, i) => (
                    <Tr key={`${s.display_name ?? "soft"}-${i}`}>
                      <Td className="max-w-[520px] truncate">{s.display_name ?? "-"}</Td>
                      <Td>{s.display_version ?? "-"}</Td>
                      <Td className="max-w-[320px] truncate">{s.publisher ?? "-"}</Td>
                      <Td>{s.install_date ?? "-"}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={`Drivers (${drivers.length})`} />
            <CardBody>
              <Table>
                <thead>
                  <tr>
                    <Th>Device</Th>
                    <Th>Versão</Th>
                    <Th>Provider</Th>
                    <Th>Inf</Th>
                  </tr>
                </thead>
                <tbody>
                  {drivers.map((d, i) => (
                    <Tr key={`${d.device_name ?? "drv"}-${i}`}>
                      <Td className="max-w-[520px] truncate">{d.device_name ?? "-"}</Td>
                      <Td>{d.driver_version ?? "-"}</Td>
                      <Td className="max-w-[320px] truncate">{d.provider_name ?? "-"}</Td>
                      <Td>{d.inf_name ?? "-"}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={`PnP (${pnp.length})`} />
            <CardBody>
              <Table>
                <thead>
                  <tr>
                    <Th>Class</Th>
                    <Th>Nome</Th>
                    <Th>Fabricante</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {pnp.map((p, i) => (
                    <Tr key={`${p.instance_id ?? "pnp"}-${i}`}>
                      <Td>{p.class ?? "-"}</Td>
                      <Td className="max-w-[520px] truncate">{p.friendly_name ?? "-"}</Td>
                      <Td className="max-w-[320px] truncate">{p.manufacturer ?? "-"}</Td>
                      <Td>{p.status ?? "-"}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}
