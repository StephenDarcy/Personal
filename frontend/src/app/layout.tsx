import type { Metadata } from "next";
import { SkipLink } from "@/components/a11y";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://stephendarcy.dev"),
  title: "Stephen Darcy",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IE">
      <body>
        <SkipLink href="#main-content">Skip to content</SkipLink>
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
      </body>
    </html>
  );
}
