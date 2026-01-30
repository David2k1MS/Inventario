export const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api";

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText} - ${text}`);
  }

  return data as T;
}

export function fmtDate(v?: string | null) {
  if (!v) return "-";
  try {
    return new Date(v).toLocaleString();
  } catch {
    return v;
  }
}

// ✅ aceita number/string/null e nunca quebra
export function fmtBytes(value: unknown) {
  if (value === null || value === undefined) return "-";

  const n =
    typeof value === "number"
      ? value
      : typeof value === "string"
      ? Number(value)
      : NaN;

  if (!Number.isFinite(n) || n <= 0) return "-";

  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let x = n;

  while (x >= 1024 && i < units.length - 1) {
    x /= 1024;
    i++;
  }

  return `${x.toFixed(1)} ${units[i]}`;
}
