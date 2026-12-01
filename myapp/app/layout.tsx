import type { Metadata } from "next";
import "./globals.css";
import FacebookPixel from "@/components/FacebookPixel";
import TopProgressBar from "@/components/TopProgressBar";
import DynamicPageTitle from "@/components/DynamicPageTitle";
import { SettingsProvider } from "@/context/SettingsContext";
import { api } from "@/lib/api";

export async function generateMetadata(): Promise<Metadata> {
  let siteName = "Broccoli";
  try {
    const res = await api.settings.get();
    if (res?.data?.storeName) {
      siteName = res.data.storeName;
    }
  } catch {
    // fallback
  }

  return {
    title: {
      default: `${siteName} | খাঁটি ও সতেজ অর্গানিক খাবার`,
      template: `%s | ${siteName}`,
    },
    description: `${siteName} - খাঁটি সরিষার তেল, ঘি, সুন্দরবনের মধু এবং শতভাগ বিশুদ্ধ দেশীয় অর্গানিক খাবার সরাসরি আপনার ঘরে।`,
    keywords: [siteName, "Broccoli Organic", "সরিষার তেল", "খাঁটি ঘি", "সুন্দরবনের মধু", "দেশি চাল", "অর্গানিক ফুড"],
    icons: {
      icon: "/broccoli-logo.svg",
      shortcut: "/broccoli-logo.svg",
      apple: "/broccoli-logo.svg",
    },
    openGraph: {
      title: `${siteName} | খাঁটি ও সতেজ অর্গানিক খাবার`,
      description: "প্রকৃতির বিশুদ্ধতা, আপনার পরিবারের জন্য। ১০০% খাঁটি ও সতেজ অর্গানিক খাবার।",
      type: "website",
      locale: "bn_BD",
      images: ["/broccoli-logo.svg"],
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-[#FAF8F0] text-[#252B25] antialiased selection:bg-[#E5B83F]/30 selection:text-[#244C32]"
      >
        <TopProgressBar />
        <SettingsProvider>
          <DynamicPageTitle />
          <FacebookPixel />
          {children}
        </SettingsProvider>
      </body>
    </html>
  );
}

