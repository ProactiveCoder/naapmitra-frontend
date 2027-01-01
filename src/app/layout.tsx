import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/inter";
import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "NaapMitra — Personal Fit & Styling Assistant", template: "%s · NaapMitra" },
  description:
    "Create your body profile once. Get exact size recommendations across clothing brands and turn style inspiration into outfits that actually fit.",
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
