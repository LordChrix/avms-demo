import { cn } from '@/lib/utils'
import { ReactNode } from 'react'

type CardVariant = 'green' | 'red' | 'gold' | 'blue'

const borderColors: Record<CardVariant, string> = {
  green: 'border-t-[#008751]',
  red: 'border-t-[#b82c1f]',
  gold: 'border-t-[#b5860d]',
  blue: 'border-t-[#2471a3]',
}

interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  variant?: CardVariant
  className?: string
  valueClassName?: string
}

export function StatCard({ label, value, sub, variant = 'green', className, valueClassName }: StatCardProps) {
  return (
    <div 
      className={cn(
        'bg-white border border-[#d0dbd2] rounded-lg p-5 shadow-sm border-t-[3px]',
        borderColors[variant],
        className
      )}
    >
      <div className="text-[11px] font-semibold uppercase tracking-wide text-[#546459] mb-1.5">
        {label}
      </div>
      <div className={cn(
        'text-[28px] font-extrabold text-[#0f1f12] tracking-tight leading-none',
        valueClassName
      )}>
        {value}
      </div>
      {sub && (
        <div className="text-[11px] text-[#8fa694] mt-1">{sub}</div>
      )}
    </div>
  )
}

// Intel card for Law Enforcement portal
interface IntelCardProps {
  value: string | number
  label: string
  variant: 'red' | 'gold' | 'blue' | 'green'
}

const intelGradients: Record<string, string> = {
  red: 'bg-gradient-to-br from-[#c0392b] to-[#a93226]',
  gold: 'bg-gradient-to-br from-[#b5860d] to-[#9a7210]',
  blue: 'bg-gradient-to-br from-[#2471a3] to-[#1a5276]',
  green: 'bg-gradient-to-br from-[#008751] to-[#006d3c]',
}

export function IntelCard({ value, label, variant }: IntelCardProps) {
  return (
    <div className={cn('rounded-lg p-5 text-white text-center', intelGradients[variant])}>
      <div className="text-[34px] font-extrabold tracking-tight leading-none">{value}</div>
      <div className="text-[10px] font-bold opacity-80 uppercase tracking-wider mt-1">{label}</div>
    </div>
  )
}

// Wallet card for Insurance portal
interface WalletCardProps {
  balance: string
  accountInfo: string
  children?: ReactNode
}

export function WalletCard({ balance, accountInfo, children }: WalletCardProps) {
  return (
    <div className="bg-gradient-to-br from-[#006d3c] to-[#004d2a] rounded-xl p-6 text-white relative overflow-hidden wallet-card">
      <div className="text-[11px] opacity-70 uppercase tracking-wider mb-1.5">Revenue Wallet Balance</div>
      <div className="text-[36px] font-extrabold tracking-tight leading-none mb-1">{balance}</div>
      <div className="text-xs opacity-60">{accountInfo}</div>
      {children && <div className="mt-4 flex gap-2">{children}</div>}
    </div>
  )
}
