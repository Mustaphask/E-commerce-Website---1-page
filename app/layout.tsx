import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"], // ✅ correct
});

export const metadata: Metadata = {
  title: "Sportify - Sportswear • Sneakers • Fitness",
  description: "Premium athletic footwear and sportswear. Run faster, live stronger. Authentic brands, verified quality.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}


