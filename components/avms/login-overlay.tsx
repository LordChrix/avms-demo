'use client'

import { useState, useEffect } from 'react'
import { useStore, PORTAL_CFG, CREDS } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function LoginOverlay() {
  const loginTarget = useStore((s) => s.loginTarget)
  const setLoginTarget = useStore((s) => s.setLoginTarget)
  const login = useStore((s) => s.login)
  const showToast = useStore((s) => s.showToast)
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  
  // Pre-fill credentials when login target changes
  useEffect(() => {
    if (loginTarget) {
      const creds = CREDS[loginTarget]
      setEmail(creds.email)
      setPassword(creds.pass)
      setError(false)
    }
  }, [loginTarget])
  
  if (!loginTarget) return null
  
  const cfg = PORTAL_CFG[loginTarget]
  const creds = CREDS[loginTarget]
  
  const handleLogin = () => {
    const success = login(email, password)
    if (!success) {
      setError(true)
      showToast('Invalid email or password', 'error')
    }
  }
  
  const handleClose = () => {
    setLoginTarget(null)
    setEmail('')
    setPassword('')
    setError(false)
  }
  
  return (
    <div
      className="fixed inset-0 bg-[rgba(0,20,8,0.6)] z-[500] flex items-end sm:items-center justify-center backdrop-blur-md p-0 sm:p-5"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      <div className="bg-white rounded-t-xl sm:rounded-xl w-full sm:w-[400px] p-6 sm:p-8 shadow-2xl border-t-4 border-[#006d3c] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center gap-3 mb-1.5">
          <span className="text-4xl">{cfg.icon}</span>
          <div className="text-xl font-extrabold text-[#0f1f12]">{cfg.name}</div>
        </div>
        <p className="text-[13px] text-[#546459] mb-6">
          AVMS VisitGuard Insurance · Nigerian Tourism Development Authority
        </p>
        
        {/* Demo credentials hint */}
        <div className="bg-[#e6f2ec] border border-[#b3d9c4] rounded-md px-4 py-2.5 mb-5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#006d3c] mb-1">Demo Credentials</div>
          <code className="text-xs text-[#004d2a] font-mono block leading-relaxed">
            {creds.email}<br />{creds.pass}
          </code>
        </div>
        
        {error && (
          <div className="bg-[#fdf1ef] border border-[#f0a89f] rounded-md px-3 py-2 text-xs text-[#b82c1f] mb-3">
            Invalid email or password. Please try again.
          </div>
        )}
        
        <div className="space-y-3 mb-3">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">
              Email Address
            </Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="h-10 text-[13px]"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-[#546459]">
              Password
            </Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="h-10 text-[13px]"
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            />
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-2.5 mt-5">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleLogin}>
            Sign In →
          </Button>
        </div>
        
        <p className="text-center text-[11px] text-[#546459] mt-3">
          Secured by AVMS · FR008 · NDPR Protected
        </p>
      </div>
    </div>
  )
}
