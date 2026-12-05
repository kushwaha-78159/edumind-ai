import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EduMind AI | Your Personal AI Learning Companion",
  description: "Learn smarter with your personal AI teacher, smart document intelligence and adaptive exams.",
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
