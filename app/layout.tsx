import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Redhand — EDR for AI coding agents",
  description: "Shadow interception, learned threat profile, live verdicts. Catches the agent before it acts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
