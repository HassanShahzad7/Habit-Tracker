"use client";

import { ThemeProvider } from "next-themes";
import { ServiceWorkerRegister } from "@/components/pwa/sw-register";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange={false}
      storageKey="habit-tracker-theme"
    >
      <ServiceWorkerRegister />
      {children}
    </ThemeProvider>
  );
}
