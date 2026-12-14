import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReputePro Kenya | Reputation, made manageable",
  description: "Monitor customer feedback, manage reviews and strengthen your business reputation in Kenya."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}