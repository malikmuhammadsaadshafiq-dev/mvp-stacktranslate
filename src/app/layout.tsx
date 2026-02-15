import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StackTranslate",
  description: "Convert cryptic error stack traces into plain English explanations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}