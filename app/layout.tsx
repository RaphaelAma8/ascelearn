import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/navbar";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || "http://localhost:3000"),
  title: {
    default: "AsceLearn — Africa's knowledge, taught by Africans",
    template: "%s",
  },
  description: "Online courses built by verified instructors from across Africa.",
  openGraph: {
    title: "AsceLearn — Africa's knowledge, taught by Africans",
    description: "Online courses built by verified instructors from across Africa.",
    siteName: "AsceLearn",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "AsceLearn — Africa's knowledge, taught by Africans",
    description: "Online courses built by verified instructors from across Africa.",
  },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  const unreadCount = session?.user
    ? await prisma.notification.count({ where: { userId: session.user.id, isRead: false } })
    : 0;

  return (
    <html lang="en">
      <body className="min-h-screen bg-appbg text-ink antialiased">
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <Providers session={session}>
          <Navbar initialUnreadCount={unreadCount} />
          <main id="main-content">{children}</main>
          <footer className="border-t border-appborder px-4 py-7 text-center">
            <p className="text-xs text-inksoft">
              AsceLearn · courses built by verified instructors across Africa ·{" "}
              <a href="/verify" className="font-semibold text-cobalt">Verify a certificate</a>
            </p>
            <p className="mt-2 text-xs text-inksoft">
              <a href="/legal/terms" className="hover:text-cobalt">Terms</a> ·{" "}
              <a href="/legal/privacy" className="hover:text-cobalt">Privacy</a> ·{" "}
              <a href="/legal/refund-policy" className="hover:text-cobalt">Refunds</a> ·{" "}
              <a href="/legal/instructor-agreement" className="hover:text-cobalt">Instructor Agreement</a> ·{" "}
              <a href="/legal/community-guidelines" className="hover:text-cobalt">Community Guidelines</a>
            </p>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
