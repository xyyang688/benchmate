import type { Metadata } from "next";
import { Outfit, Playfair_Display } from "next/font/google";
import Header from "@/components/header";
import { TRPCReactProvider } from "@/utils/trpc/provider";
import "@/styles/globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export const metadata: Metadata = {
  title: "Benchmate — find your research bench",
  description: "Match undergraduates with research labs.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${outfit.variable} ${playfair.variable}`}>
      <body className="min-h-screen antialiased">
        <TRPCReactProvider>
          <Header />
          <main className="mx-auto w-full max-w-7xl px-4 pt-24 pb-24 sm:px-6">
            {children}
          </main>
        </TRPCReactProvider>
      </body>
    </html>
  );
}
