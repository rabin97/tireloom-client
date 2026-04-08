import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fosstar | Creator Commerce Platform",
  description:
    "Launch a modern creator marketplace with identity-first profiles, workspaces, campaigns, deals, payments, and analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
