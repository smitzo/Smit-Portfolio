import "./globals.css";
import localFont from "next/font/local";

const geist = localFont({
  src: "./fonts/GeistSans.woff2",
  display: "swap",
  variable: "--font-geist",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMono.woff2",
  display: "swap",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: "Smit Joshi | Backend & AI Engineer",
  description:
    "Smit Joshi is a backend and AI engineer at Odoo, building accounting localisation, LangGraph agents with deterministic guardrails, and reliable Python services.",
  openGraph: {
    title: "Smit Joshi | Backend & AI Engineer",
    description:
      "Backend systems that hold up and AI that does useful work: Odoo accounting localisation, LangGraph agents and Python services.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => { let theme = "light"; try { const saved = localStorage.getItem("portfolio-theme"); theme = saved === "light" || saved === "dark" ? saved : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; } catch {} document.documentElement.dataset.theme = theme; })();`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
