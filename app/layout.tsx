import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Get Help Sacramento | Free local support",
  description: "A private, accessible directory of free support services in the Sacramento community.",
};

export const dynamic = "force-static";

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
