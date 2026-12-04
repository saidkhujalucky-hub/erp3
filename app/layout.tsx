import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hisobchi — Xarajatlar",
  description: "Xarajatlarni boshqarish tizimi",
};

type Props = {
  children: React.ReactNode;
};

export default function RootLayout({ children }: Props) {
  return (
    <html lang="uz">
      <body>{children}</body>
    </html>
  );
}
