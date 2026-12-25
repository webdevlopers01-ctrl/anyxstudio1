import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact ANYX Studio | Start a Creative Project",
  description: "Contact ANYX Studio to discuss gaming design, graphic design, GFX, VFX, motion, streaming assets and custom creative projects.",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
