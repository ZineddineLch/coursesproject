import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata = {
  title: "Les Cours - Plateforme Numérique Algérienne de Soutien Scolaire",
  description: "Rapprocher le savoir de chaque élève algérien et ouvrir aux enseignants les portes d'une classe sans limites. Cours en direct et rediffusions.",
  keywords: ["éducation", "soutien scolaire", "Algérie", "cours particuliers", "baccalauréat", "enseignement"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className="scroll-smooth">
      <body
        className={`${inter.variable} ${outfit.variable} font-sans antialiased bg-background text-foreground`}
      >
        {children}
      </body>
    </html>
  );
}
