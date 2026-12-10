import type { Metadata } from "next";
import { Marcellus } from "next/font/google";
import { cookies } from "next/headers";
import { COOKIE_DO_TEMA } from "@/lib/tema";
import "./globals.css";

// Letra serifada dos títulos, próxima da do logo.
const marca = Marcellus({
  weight: "400",
  subsets: ["latin"],
  variable: "--fonte-marca",
});

export const metadata: Metadata = {
  title: {
    default: "Harmonia",
    template: "%s · Harmonia",
  },
  description: "Controle de contas a pagar da loja.",
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const escolhido = (await cookies()).get(COOKIE_DO_TEMA)?.value;
  const tema = escolhido === "escuro" ? "escuro" : "claro";

  return (
    <html
      lang="pt-BR"
      className={marca.variable}
      data-tema={tema}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
