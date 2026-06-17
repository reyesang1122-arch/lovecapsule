import type { Metadata, Viewport } from "next";
import "./globals.css";
import XinyuWidget from "@/components/XinyuWidget";

export const metadata: Metadata = {
  title: "LoveCapsule 爱情扭蛋机 — 抽出你的命定TA",
  description:
    "扭一扭，遇见命中注定的他/她。男友・女友・情侣卡牌图鉴收集，N→UR 稀有度与保底机制，看看你今天能抽到谁？",
  openGraph: {
    title: "LoveCapsule 爱情扭蛋机",
    description: "扭一扭，遇见命定的TA。20 张恋爱卡牌等你收集 💞",
    type: "website",
  },
  icons: {
    icon: "/lovecapsule-logo-round.png",
    apple: "/lovecapsule-logo-round.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#ff8fb1",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="font-sans antialiased">
        {children}
        <XinyuWidget />
      </body>
    </html>
  );
}
