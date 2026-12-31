"use client"

import { usePwaInstall } from '@/hooks/use-pwa-install'

export function InstallBanner() {
  const { canInstall, promptInstall } = usePwaInstall()

  if (!canInstall) return null

  return (
    <div className="fixed bottom-20 inset-x-4 md:inset-x-auto md:right-4 md:left-auto md:w-80 bg-card border border-border rounded-2xl p-4 shadow-lg z-40 flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5 text-primary-foreground"
        >
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm">Install Fix Your Habits</p>
        <p className="text-xs text-muted-foreground">Add to home screen for the best experience</p>
      </div>
      <button onClick={promptInstall} className="text-primary font-medium text-sm shrink-0">
        Install
      </button>
    </div>
  )
}
