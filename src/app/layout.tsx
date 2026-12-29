import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Draftspace",
  description: "A shared workspace for writing and editing documents.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
