import type { Metadata } from "next";
import "./globals.css";
import "./hero-stage.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "SkillBridge — hire the edit, not the agency",
  description:
    "SkillBridge is an affordable, reliable creative-services marketplace. Fixed-price briefs for video editors, designers, writers and 3D artists — with verified talent and escrow payouts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Roboto:ital,wght@0,300;0,400;0,500;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="grain" aria-hidden />
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
