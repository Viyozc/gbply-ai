import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GBPly — Google Business Profile Audit & AI Content for Local Businesses",
  description:
    "Free Google Business Profile health audit plus AI-generated Posts, Q&A, descriptions, and review replies tuned for local SEO.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
