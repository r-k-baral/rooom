import { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Commissioner } from "next/font/google";

import "@stream-io/video-react-sdk/dist/css/styles.css";
import "react-datepicker/dist/react-datepicker.css";
import "./globals.css";
import PwaSetup from "@/components/PwaSetup";
import { Toaster } from "@/components/ui/toaster";
import { clerkText } from "@/constants/clerk";

const commissioner = Commissioner({
  subsets: ["latin"],
  axes: ["FLAR", "VOLM"],
  variable: "--font-commissioner",
});

export const metadata: Metadata = {
  title: { default: "Room", template: "%s | Room" },
  description: "Video meetings, held in your browser.",
  appleWebApp: { capable: true, title: "Room" },
};

export const viewport: Viewport = { themeColor: "#4A0E1C" };

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={commissioner.variable}>
      <ClerkProvider
        afterSignOutUrl="/sign-in"
        localization={clerkText}
        appearance={{
          layout: {
            socialButtonsVariant: "iconButton",
            logoPlacement: "none",
          },
          variables: {
            colorText: "#2B0710",
            colorTextSecondary: "#7A4650",
            colorPrimary: "#4A0E1C",
            colorDanger: "#B3202F",
            colorBackground: "#ffffff",
            colorInputBackground: "#ffffff",
            colorInputText: "#2B0710",
            borderRadius: "0px",
            fontFamily: "var(--font-commissioner), Arial, sans-serif",
          },
        }}
      >
        <body className="bg-white font-sans text-deep">
          <PwaSetup />
          <Toaster />
          {children}
        </body>
      </ClerkProvider>
    </html>
  );
}
