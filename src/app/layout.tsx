import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {title:"Ale Learning OS",description:"AI Engineering · Biotecnología"};
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {return <html lang="es"><body>{children}</body></html>;}
