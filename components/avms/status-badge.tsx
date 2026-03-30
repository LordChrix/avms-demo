import { cn } from '@/lib/utils'

type BadgeVariant = 
  | 'green' | 'red' | 'gold' | 'blue' | 'purple' | 'gray'
  | 'compliant' | 'partial' | 'non-compliant'
  | 'active' | 'paid' | 'settled' | 'pending' | 'unpaid'
  | 'wanted' | 'open' | 'resolved' | 'investigating'
  | 'high' | 'medium' | 'low' | 'suspended'

const variantMap: Record<string, string> = {
  green: 'bg-[#d4eddf] text-[#1a5c35] border-[#a8d8bc]',
  red: 'bg-[#f8dbd8] text-[#8a2115] border-[#e8b0ab]',
  gold: 'bg-[#fdf0cc] text-[#7d5e00] border-[#e0c46a]',
  blue: 'bg-[#dce8f7] text-[#1a4a7a] border-[#a8c8ef]',
  purple: 'bg-[#ede3f7] text-[#5a2d82] border-[#c8a8e8]',
  gray: 'bg-[#e4ebe5] text-[#546459] border-[#d0dbd2]',
  
  // Compliance statuses
  compliant: 'bg-[#d4eddf] text-[#1a5c35] border-[#a8d8bc]',
  partial: 'bg-[#fdf0cc] text-[#7d5e00] border-[#e0c46a]',
  'non-compliant': 'bg-[#f8dbd8] text-[#8a2115] border-[#e8b0ab]',
  
  // Transaction/payment statuses
  active: 'bg-[#d4eddf] text-[#1a5c35] border-[#a8d8bc]',
  paid: 'bg-[#d4eddf] text-[#1a5c35] border-[#a8d8bc]',
  settled: 'bg-[#d4eddf] text-[#1a5c35] border-[#a8d8bc]',
  pending: 'bg-[#fdf0cc] text-[#7d5e00] border-[#e0c46a]',
  unpaid: 'bg-[#f8dbd8] text-[#8a2115] border-[#e8b0ab]',
  
  // Alert/POI statuses
  wanted: 'bg-[#f8dbd8] text-[#8a2115] border-[#e8b0ab]',
  open: 'bg-[#fdf0cc] text-[#7d5e00] border-[#e0c46a]',
  resolved: 'bg-[#e4ebe5] text-[#546459] border-[#d0dbd2]',
  investigating: 'bg-[#dce8f7] text-[#1a4a7a] border-[#a8c8ef]',
  
  // Priority
  high: 'bg-[#f8dbd8] text-[#8a2115] border-[#e8b0ab]',
  medium: 'bg-[#fdf0cc] text-[#7d5e00] border-[#e0c46a]',
  low: 'bg-[#dce8f7] text-[#1a4a7a] border-[#a8c8ef]',
  
  // User status
  suspended: 'bg-[#f8dbd8] text-[#8a2115] border-[#e8b0ab]',

  // Guest status
  'checked-in': 'bg-[#d4eddf] text-[#1a5c35] border-[#a8d8bc]',
  'checked-out': 'bg-[#e4ebe5] text-[#546459] border-[#d0dbd2]',

  // Insurance
  expired: 'bg-[#e4ebe5] text-[#546459] border-[#d0dbd2]',
  cancelled: 'bg-[#f8dbd8] text-[#8a2115] border-[#e8b0ab]',

  // Claim types
  medical: 'bg-[#dce8f7] text-[#1a4a7a] border-[#a8c8ef]',
  accident: 'bg-[#fdf0cc] text-[#7d5e00] border-[#e0c46a]',
  theft: 'bg-[#f8dbd8] text-[#8a2115] border-[#e8b0ab]',
  legal: 'bg-[#ede3f7] text-[#5a2d82] border-[#c8a8e8]',

  // Claim decisions
  approved: 'bg-[#d4eddf] text-[#1a5c35] border-[#a8d8bc]',
  rejected: 'bg-[#f8dbd8] text-[#8a2115] border-[#e8b0ab]',

  // Inspection
  passed: 'bg-[#d4eddf] text-[#1a5c35] border-[#a8d8bc]',
  failed: 'bg-[#f8dbd8] text-[#8a2115] border-[#e8b0ab]',

  // Security
  clear: 'bg-[#d4eddf] text-[#1a5c35] border-[#a8d8bc]',
  flagged: 'bg-[#f8dbd8] text-[#8a2115] border-[#e8b0ab]',
  none: 'bg-[#e4ebe5] text-[#546459] border-[#d0dbd2]',
  found: 'bg-[#d4eddf] text-[#1a5c35] border-[#a8d8bc]',
  closed: 'bg-[#e4ebe5] text-[#546459] border-[#d0dbd2]',

  // Portals
  admin: 'bg-[#fdf0cc] text-[#7d5e00] border-[#e0c46a]',
  hotel: 'bg-[#d4eddf] text-[#1a5c35] border-[#a8d8bc]',
  insurer: 'bg-[#dce8f7] text-[#1a4a7a] border-[#a8c8ef]',
  ntdc: 'bg-[#ede3f7] text-[#5a2d82] border-[#c8a8e8]',
  law: 'bg-[#f8dbd8] text-[#8a2115] border-[#e8b0ab]',
}

interface StatusBadgeProps {
  status: BadgeVariant | string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variant = variantMap[status] || variantMap.gray
  
  return (
    <span 
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border gap-1',
        variant,
        className
      )}
    >
      {status || '—'}
    </span>
  )
}

export function ComplianceBadge({ status }: { status: string }) {
  return <StatusBadge status={status} />
}
