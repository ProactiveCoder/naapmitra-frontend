import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/inter";
import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Naapmitra", template: "%s · Naapmitra" },
  description: "Find the right clothing size in any brand.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
