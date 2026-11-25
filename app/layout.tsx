import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import Header from "@/components/header";
import { TRPCReactProvider } from "@/utils/trpc/provider";
import "@/styles/globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: "Benchmate — find your research bench",
  description: "Match undergraduates with research labs.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`}>
      <body className="min-h-screen antialiased">
        <TRPCReactProvider>
          <Header />
          <main className="mx-auto w-full max-w-6xl px-4 pt-8 pb-24 sm:px-6">
            {children}
          </main>
        </TRPCReactProvider>
      </body>
    </html>
  );
}
