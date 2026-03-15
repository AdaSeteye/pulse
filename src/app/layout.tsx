import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Consensus Pulse | Internet Consensus Analysis",
  description: "Analyze public discussions and get unbiased consensus summaries on topics and trends.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
