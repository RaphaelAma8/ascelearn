import { prisma } from "@/lib/prisma";
import { ScrollText } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AuditLogPage() {
  const logs = await prisma.auditLog.findMany({
    include: { actor: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-9 sm:px-6">
      <h1 className="mb-1.5 font-display text-2xl font-semibold text-ink sm:text-3xl">Audit log</h1>
      <p className="mb-7 text-inksoft">The most recent 100 administrative actions.</p>

      {logs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-appborder bg-white p-10 text-center">
          <ScrollText size={26} className="mx-auto mb-2.5 text-inksoft" />
          <p className="text-inksoft">Nothing logged yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-appborder bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-appborder bg-appbg text-xs font-bold uppercase tracking-wide text-inksoft">
              <tr>
                <th className="px-4 py-3">When</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-appborder last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-inksoft">{log.createdAt.toLocaleString()}</td>
                  <td className="px-4 py-3 font-semibold text-ink">{log.actor.name}</td>
                  <td className="px-4 py-3">
                    <code className="rounded bg-appbg px-1.5 py-0.5 text-xs">{log.action}</code>
                  </td>
                  <td className="px-4 py-3 text-xs text-inksoft">{log.targetType ? `${log.targetType}${log.targetId ? ` (${log.targetId.slice(0, 8)}…)` : ""}` : "—"}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-xs text-inksoft" title={log.metadata ? JSON.stringify(log.metadata) : ""}>
                    {log.metadata ? JSON.stringify(log.metadata) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
