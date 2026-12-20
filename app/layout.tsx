import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "رفيقي سر تميزي | مبادرة رفقاء التعلم",
  description: "برنامج المراجعة التفاعلي للصف الثالث الابتدائي - مادة لغتي",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="antialiased">{children}</body>
    </html>
  );
}
