'use client'

import { cn } from '@/lib/utils'

/*
  Real publicly-available logos for Nigerian government agencies and insurance companies.
  All URLs point to official / widely-used public assets.
*/

export const LOGO_URLS: Record<string, string> = {
  // Nigerian Government
  coatOfArms: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Coat_of_arms_of_Nigeria.svg/180px-Coat_of_arms_of_Nigeria.svg.png',
  ntda: 'https://ntdc.gov.ng/img/ntdcLogo.png',
  // Insurance companies
  aiico: 'https://www.aiico.com.ng/wp-content/uploads/2021/07/aiico-logo.png',
  leadway: 'https://leadway.com/wp-content/uploads/2022/02/leadway_assurance_logo.png',
  axaMansard: 'https://www.axamansard.com/wp-content/themes/developer/images/AXA-MANSARD-LOGO.png',
}

/* ──────────────── Inline SVG icons (fallback & government entities) ──────────────── */

export function NigeriaCoatOfArms({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="48" fill="#004d2a" stroke="#b5860d" strokeWidth="3"/>
      <path d="M50 18L38 30v14l-12 8v12l12 8v6l12 8 12-8v-6l12-8V52l-12-8V30L50 18z" fill="#008751" stroke="#b5860d" strokeWidth="1.5"/>
      <path d="M50 28l-6 6v10l-8 6v8l8 6v4l6 4 6-4v-4l8-6v-8l-8-6V34l-6-6z" fill="white" fillOpacity=".9"/>
      <path d="M44 48h12M50 42v12" stroke="#006d3c" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M30 76h40" stroke="#b5860d" strokeWidth="2"/>
      <text x="50" y="90" textAnchor="middle" fontSize="8" fontWeight="800" fill="#b5860d" fontFamily="system-ui">FRN</text>
    </svg>
  )
}

export function ShieldIcon({ size = 32, color = '#006d3c', className }: { size?: number; color?: string; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/>
    </svg>
  )
}

/* ──────────────── Stakeholder Logo component ──────────────── */

interface StakeholderLogoProps {
  type: 'admin' | 'hotel' | 'insurer' | 'ntdc' | 'law' | 'aiico' | 'leadway' | 'axaMansard' | 'coatOfArms' | 'ntda'
  size?: number
  className?: string
  withLabel?: boolean
}

const LOGO_CONFIG: Record<string, { url?: string; fallback: string; label: string; bg: string }> = {
  admin: { url: LOGO_URLS.coatOfArms, fallback: '🇳🇬', label: 'Admin', bg: 'bg-[#b5860d]/10' },
  hotel: { fallback: '🏨', label: 'Hotels', bg: 'bg-[#008751]/10' },
  insurer: { fallback: '🛡', label: 'Insurance', bg: 'bg-[#2471a3]/10' },
  ntdc: { url: LOGO_URLS.ntda, fallback: '⚖', label: 'NTDA', bg: 'bg-[#6c3483]/10' },
  law: { fallback: '🔰', label: 'DSS', bg: 'bg-[#b82c1f]/10' },
  aiico: { url: LOGO_URLS.aiico, fallback: 'AI', label: 'AIICO Insurance', bg: 'bg-white' },
  leadway: { url: LOGO_URLS.leadway, fallback: 'LW', label: 'Leadway Assurance', bg: 'bg-white' },
  axaMansard: { url: LOGO_URLS.axaMansard, fallback: 'AX', label: 'AXA Mansard', bg: 'bg-white' },
  coatOfArms: { url: LOGO_URLS.coatOfArms, fallback: '🇳🇬', label: 'Federal Republic of Nigeria', bg: 'bg-transparent' },
  ntda: { url: LOGO_URLS.ntda, fallback: 'NTDA', label: 'NTDA', bg: 'bg-transparent' },
}

export function StakeholderLogo({ type, size = 40, className, withLabel }: StakeholderLogoProps) {
  const config = LOGO_CONFIG[type] || LOGO_CONFIG.admin

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className={cn('rounded-lg flex items-center justify-center shrink-0 overflow-hidden', config.bg)}
        style={{ width: size, height: size }}>
        {config.url ? (
          <img
            src={config.url}
            alt={config.label}
            width={size - 8}
            height={size - 8}
            className="object-contain"
            onError={(e) => {
              const target = e.currentTarget
              target.style.display = 'none'
              const parent = target.parentElement
              if (parent) {
                const span = document.createElement('span')
                span.textContent = config.fallback
                span.style.fontSize = `${size * 0.5}px`
                parent.appendChild(span)
              }
            }}
          />
        ) : (
          <span style={{ fontSize: size * 0.5 }}>{config.fallback}</span>
        )}
      </div>
      {withLabel && <span className="text-sm font-semibold">{config.label}</span>}
    </div>
  )
}

/* ──────────────── Insurer logo by ID ──────────────── */

export function InsurerLogo({ insurerId, size = 32, className }: { insurerId: string; size?: number; className?: string }) {
  const map: Record<string, keyof typeof LOGO_CONFIG> = {
    INS001: 'aiico',
    INS002: 'leadway',
    INS003: 'axaMansard',
  }
  const type = map[insurerId] || 'insurer'
  return <StakeholderLogo type={type as StakeholderLogoProps['type']} size={size} className={className} />
}

/* ──────────────── Portal logo for sidebar/header (replaces emojis) ──────────────── */

const PORTAL_ICONS: Record<string, { svg: string; bg: string }> = {
  admin: { svg: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z', bg: '#b5860d' },
  hotel: { svg: 'M7 14c-1.66 0-3-1.34-3-3s1.34-3 3-3h3v-2H7C4.24 6 2 8.24 2 11s2.24 5 5 5h3v-2H7zm10-7h-3v2h3c1.66 0 3 1.34 3 3s-1.34 3-3 3h-3v2h3c2.76 0 5-2.24 5-5s-2.24-5-5-5zm-9 6h8v-2H8v2z', bg: '#008751' },
  insurer: { svg: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z', bg: '#2471a3' },
  ntdc: { svg: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z', bg: '#6c3483' },
  law: { svg: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z', bg: '#b82c1f' },
}

export function PortalIcon({ portal, size = 36, className }: { portal: string; size?: number; className?: string }) {
  const icon = PORTAL_ICONS[portal] || PORTAL_ICONS.admin
  return (
    <div
      className={cn('rounded-lg flex items-center justify-center shrink-0', className)}
      style={{ width: size, height: size, background: `${icon.bg}20` }}
    >
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill={icon.bg}>
        <path d={icon.svg} />
      </svg>
    </div>
  )
}
