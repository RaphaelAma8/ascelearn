import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Bell } from "lucide-react";
import { markAllNotificationsRead, markNotificationRead } from "@/actions/notifications";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const session = await getServerSession(authOptions);
  const notifications = await prisma.notification.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto max-w-2xl px-4 py-9 sm:px-6">
      <div className="mb-7 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">Notifications</h1>
        {unreadCount > 0 && (
          <form action={markAllNotificationsRead}>
            <button type="submit" className="text-sm font-bold text-cobalt">Mark all as read</button>
          </form>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-appborder bg-white p-10 text-center">
          <Bell size={28} className="mx-auto mb-2.5 text-inksoft" />
          <p className="text-inksoft">Nothing here yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {notifications.map((n) => (
            <div key={n.id} className={`rounded-lg border p-4 ${n.isRead ? "border-appborder bg-white" : "border-cobalt bg-cobaltsoft"}`}>
              <div className="mb-1 flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-ink">{n.title}</span>
                {!n.isRead && <span className="h-2 w-2 flex-shrink-0 rounded-full bg-cobalt" />}
              </div>
              <p className="mb-2 text-sm text-inksoft">{n.body}</p>
              <div className="flex items-center justify-between text-xs text-inksoft">
                <span>{n.createdAt.toLocaleString()}</span>
                <div className="flex items-center gap-3">
                  {n.link && <Link href={n.link} className="font-bold text-cobalt">View →</Link>}
                  {!n.isRead && (
                    <form action={markNotificationRead.bind(null, n.id)}>
                      <button type="submit" className="font-bold text-inksoft hover:text-ink">Mark read</button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
