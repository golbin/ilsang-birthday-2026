import type { Metadata } from "next";
import { Noto_Sans_KR, Playfair_Display, Dancing_Script } from "next/font/google";
import "./globals.css";

const notoSansKR = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["700", "900"],
});

const dancingScript = Dancing_Script({
  variable: "--font-dancing",
  subsets: ["latin"],
  weight: ["700"],
});

export const metadata: Metadata = {
  title: "🎂 윤일상 형 생일 축하합니다!",
  description: "윤일상 형의 52번째 생일을 진심으로 축하합니다! 🎉",
  openGraph: {
    title: "🎂 윤일상 형 생일 축하합니다!",
    description: "윤일상 형의 52번째 생일을 진심으로 축하합니다! 🎉",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${notoSansKR.variable} ${playfair.variable} ${dancingScript.variable}`}>
        {children}
      </body>
    </html>
  );
}
