import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GovAI | Indian Government Schemes Portal",
  description: "Official RAG-powered assistant for National Welfare Schemes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <style dangerouslySetInnerHTML={{ __html: `
          * { 
            box-shadow: none !important; 
            --tw-ring-offset-shadow: 0 0 #0000 !important;
            --tw-ring-shadow: 0 0 #0000 !important;
            --tw-shadow: 0 0 #0000 !important;
          }
          body { 
            background-color: #fdfcfb !important; 
            color: #0c110c !important; 
          }
          .dark body {
            background-color: #050705 !important;
            color: #f0fdf4 !important;
          }
          [style*="background-color: rgb(17, 66, 27)"], 
          [style*="background-color: #11421b"] {
            background-color: #11421b !important;
            opacity: 1 !important;
          }
        `}} />
      </body>
    </html>
  );
}
