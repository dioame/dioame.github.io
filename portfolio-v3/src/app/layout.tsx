import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import ChatBot from "@/components/chatbot/ChatBot";
import { site } from "@/lib/content";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

const title = `${site.fullName} | Software, built from the ground up`;

export const metadata: Metadata = {
  metadataBase: new URL(site.portfolio),
  title,
  description: site.description,
  openGraph: {
    title,
    description: site.description,
    url: "/",
    type: "website",
    images: ["/images/building.jpg"],
  },
};

export const viewport: Viewport = { themeColor: "#d3e0e3" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} antialiased`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        {children}
        <ChatBot />
      </body>
    </html>
  );
}
