import { cn } from '@/lib/utils'
import { ReactNode } from 'react'

type AlertVariant = 'green' | 'red' | 'gold' | 'blue'

const variantStyles: Record<AlertVariant, string> = {
  green: 'bg-[#e6f2ec] border-[#b3d9c4] text-[#004d2a]',
  red: 'bg-[#fdf1ef] border-[#f0a89f] text-[#b82c1f]',
  gold: 'bg-[#fdf6e3] border-[#e8c97a] text-[#b5860d]',
  blue: 'bg-[#e8f0fb] border-[#a8c0e8] text-[#1a3a6a]',
}

const icons: Record<AlertVariant, string> = {
  green: '✓',
  red: '⚠',
  gold: '⚠',
  blue: 'ℹ',
}

interface AlertBannerProps {
  variant: AlertVariant
  children: ReactNode
  icon?: string
  className?: string
}

export function AlertBanner({ variant, children, icon, className }: AlertBannerProps) {
  return (
    <div 
      className={cn(
        'px-4 py-2.5 rounded-md text-[13px] flex items-start gap-2.5 leading-relaxed border',
        variantStyles[variant],
        className
      )}
    >
      <span className="shrink-0 text-[15px] mt-0.5">{icon || icons[variant]}</span>
      <div>{children}</div>
    </div>
  )
}
