import type { Metadata, Viewport } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Ricorrenze · Parrocchia Sacra Famiglia",
  description: "Calendario delle ricorrenze della Parrocchia Sacra Famiglia e area di gestione riservata.",
  applicationName: "Ricorrenze Sacra Famiglia"
}

export const viewport: Viewport = {
  themeColor: "#f6f4ee",
  width: "device-width",
  initialScale: 1
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  )
}
