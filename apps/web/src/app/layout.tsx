import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "KariyerAI",
  description: "AI-powered CV and career assistant for software developers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hasClerkPublishableKey = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  const body = <body>{children}</body>;

  return (
    <html lang="tr">
      {hasClerkPublishableKey ? <ClerkProvider>{body}</ClerkProvider> : body}
    </html>
  );
}
