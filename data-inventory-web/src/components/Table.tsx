import type { ReactNode } from "react";

type CellProps = {
  children: ReactNode;
  className?: string;
};

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-auto rounded-xl border border-slate-200">
      <table className="min-w-full text-sm">{children}</table>
    </div>
  );
}

export function Th({ children, className = "" }: CellProps) {
  return (
    <th
      className={`whitespace-nowrap bg-slate-50 px-3 py-2 text-left font-medium text-slate-700 ${className}`}
    >
      {children}
    </th>
  );
}

export function Td({ children, className = "" }: CellProps) {
  return (
    <td className={`whitespace-nowrap px-3 py-2 text-slate-800 ${className}`}>
      {children}
    </td>
  );
}

export function Tr({ children }: { children: ReactNode }) {
  return (
    <tr className="border-t border-slate-100 hover:bg-slate-50">{children}</tr>
  );
}
