import type { Metadata, Viewport } from "next";
import { Inter, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const nastaliq = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "IMDAD: Find the government aid your family qualifies for",
  description:
    "Answer 11 questions and IMDAD checks 12 Pakistani government schemes, from BISP Kafalat to the Sehat Card: what you may get, and exactly how to apply.",
};

export const viewport: Viewport = {
  themeColor: "#01411C",
};

// Applies the persisted language before first paint so the Urdu toggle never
// flashes English content (lang/dir must be on <html> for RTL rendering).
const langScript = `try{var l=localStorage.getItem("imdad-lang");if(l==="ur"){document.documentElement.lang="ur";document.documentElement.dir="rtl";}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${inter.variable} ${nastaliq.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: langScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
