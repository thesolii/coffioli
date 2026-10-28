import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coffioli — Make Your Coffee",
  description:
    "Create your own coffee with Coffioli. Choose your blend, roast, flavors, and style in an interactive 3D journey.",
  icons: {
    icon: [{ url: "/icons/coffee-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/coffee-180.png", sizes: "180x180", type: "image/png" }],
  },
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
