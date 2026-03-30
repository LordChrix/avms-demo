'use client'

import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

export function Toast() {
  const toast = useStore((s) => s.toast)
  
  if (!toast) return null
  
  const typeStyles = {
    success: 'bg-[#006d3c] text-white',
    error: 'bg-[#b82c1f] text-white',
    info: 'bg-[#2471a3] text-white',
    warn: 'bg-[#b5860d] text-white',
  }
  
  const icons = {
    success: '✓',
    error: '✕',
    info: 'ℹ',
    warn: '⚠',
  }
  
  return (
    <div 
      className={cn(
        'fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-[600] px-5 py-3 rounded-lg text-[13px] font-semibold shadow-lg flex items-center gap-2 sm:max-w-[380px] animate-in slide-in-from-bottom-2 fade-in',
        typeStyles[toast.type]
      )}
    >
      <span>{icons[toast.type]}</span>
      {toast.msg}
    </div>
  )
}
