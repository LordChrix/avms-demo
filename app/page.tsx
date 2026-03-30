'use client'

import { useStore } from '@/lib/store'
import { LandingPage } from '@/components/avms/landing-page'
import { LoginOverlay } from '@/components/avms/login-overlay'
import { AppShell } from '@/components/avms/app-shell'
import { Toast } from '@/components/avms/toast'

export default function Home() {
  const portal = useStore((s) => s.portal)
  
  return (
    <main className="min-h-screen">
      {portal ? <AppShell /> : <LandingPage />}
      <LoginOverlay />
      <Toast />
    </main>
  )
}
