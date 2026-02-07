import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DeployX — Adult AI Companions",
  description: "Premium AI companion chat experiences for adults.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
