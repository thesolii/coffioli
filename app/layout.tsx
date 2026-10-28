import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coffioli — Make Your Coffee",
  description:
    "Create your own coffee with Coffioli. Choose your blend, roast, flavors, and style in an interactive 3D journey.",
  appleWebApp: {
    capable: true,
    title: "Coffioli",
    statusBarStyle: "default",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
