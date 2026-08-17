import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Community Link | Free local support",
  description: "A private, accessible directory of free local support services.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
