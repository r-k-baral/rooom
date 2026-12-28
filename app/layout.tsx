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
import { DEFAULT_THEME, THEME_SCRIPT } from "@/constants/themes";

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

export const viewport: Viewport = { themeColor: "#FFFFFF" };

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme={DEFAULT_THEME}
      className={commissioner.variable}
      // The script changes data-theme before React starts
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <ClerkProvider
        afterSignOutUrl="/sign-in"
        localization={clerkText}
        appearance={{
          layout: {
            socialButtonsVariant: "iconButton",
            logoPlacement: "none",
          },
          variables: {
            // Clerk makes lighter and darker shades of these by itself
            colorText: "rgb(var(--ink))",
            colorTextSecondary: "rgb(var(--muted))",
            colorPrimary: "rgb(var(--primary))",
            colorTextOnPrimaryBackground: "rgb(var(--on-primary))",
            colorNeutral: "rgb(var(--ink))",
            colorDanger: "rgb(var(--danger))",
            colorBackground: "rgb(var(--surface))",
            colorInputBackground: "rgb(var(--field))",
            colorInputText: "rgb(var(--ink))",
            borderRadius: "0px",
            fontFamily: "var(--font-commissioner), Arial, sans-serif",
          },
        }}
      >
        <body className="bg-surface font-sans text-ink">
          <PwaSetup />
          <Toaster />
          {children}
        </body>
      </ClerkProvider>
    </html>
  );
}
