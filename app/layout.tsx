import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TransPay | Automotive Transmission Shop Financing",
  description:
    "Licensed Credit Grantor short-term installment loan financing for automotive transmission repairs, rebuilds, and shop services. 12, 18, and 24-month loans.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className={`${inter.className} min-h-screen bg-[#080D1A] text-slate-100 antialiased`}>
        {children}
      </body>
    </html>
  );
}
