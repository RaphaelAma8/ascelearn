import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/navbar";

export const metadata: Metadata = {
  title: "AsceLearn — Africa's knowledge, taught by Africans",
  description: "Online courses built by verified instructors from across Africa.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-appbg text-ink antialiased">
        <Providers>
          <Navbar />
          <main>{children}</main>
          <footer className="border-t border-appborder px-4 py-7 text-center">
            <p className="text-xs text-inksoft">
              AsceLearn · courses built by verified instructors across Africa ·{" "}
              <a href="/verify" className="font-semibold text-cobalt">Verify a certificate</a>
            </p>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
