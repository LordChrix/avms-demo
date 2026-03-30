import { ReactNode } from 'react'

interface PageHeaderProps {
  breadcrumb?: string
  title: string
  subtitle?: string
  badge?: ReactNode
  actions?: ReactNode
}

export function PageHeader({ breadcrumb, title, subtitle, badge, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-6 gap-3 sm:gap-4">
      <div className="min-w-0">
        {breadcrumb && (
          <div className="text-xs text-[#546459] mb-1 truncate" dangerouslySetInnerHTML={{ __html: breadcrumb }} />
        )}
        <div className="flex items-center gap-3">
          <h1 className="text-lg sm:text-[22px] font-extrabold text-[#0f1f12] tracking-tight">{title}</h1>
          {badge}
        </div>
        {subtitle && <p className="text-[12px] sm:text-[13px] text-[#546459] mt-0.5">{subtitle}</p>}
      </div>
      {actions && (
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {actions}
        </div>
      )}
    </div>
  )
}
