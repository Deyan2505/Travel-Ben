import type { ReactNode } from "react";
import "../globals.css";
import { createMetadata, themeScript } from "../site-config";

export const metadata = createMetadata("bg");

export default function BulgarianLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bg" dir="ltr" data-theme="dark" suppressHydrationWarning>
      <head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Heebo:wght@200;300;400;500;700&display=swap" /><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}

