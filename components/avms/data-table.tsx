'use client'

import { useState, ReactNode } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface Column<T> {
  key: string
  header: string
  render?: (item: T) => ReactNode
  className?: string
}

interface DataTableProps<T> {
  title?: string
  titleActions?: ReactNode
  columns: Column<T>[]
  data: T[]
  searchable?: boolean
  searchPlaceholder?: string
  rowKey: (item: T) => string
  onRowClick?: (item: T) => void
  highlightCondition?: (item: T) => boolean
}

export function DataTable<T>({ 
  title, 
  titleActions,
  columns, 
  data, 
  searchable, 
  searchPlaceholder = 'Search...',
  rowKey,
  onRowClick,
  highlightCondition,
}: DataTableProps<T>) {
  const [search, setSearch] = useState('')
  
  const filteredData = search
    ? data.filter(item => 
        JSON.stringify(item).toLowerCase().includes(search.toLowerCase())
      )
    : data
  
  return (
    <div className="bg-white border border-[#d0dbd2] rounded-lg overflow-hidden shadow-sm">
      {(title || searchable) && (
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#f0f4f1] border-b border-[#d0dbd2]">
          {title && <h3 className="text-sm font-bold">{title}</h3>}
          <div className="flex items-center gap-3">
            {searchable && (
              <Input
                type="text"
                placeholder={searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-8 w-[220px] text-[13px] bg-white"
              />
            )}
            {titleActions}
          </div>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {columns.map((col) => (
                <th 
                  key={col.key}
                  className="bg-[#e4ebe5] px-4 py-2.5 text-[11px] font-bold uppercase tracking-wide text-[#546459] text-left border-b border-[#d0dbd2]"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredData.map((item) => (
              <tr 
                key={rowKey(item)}
                onClick={() => onRowClick?.(item)}
                className={cn(
                  'hover:bg-[#f2f8f4] transition-colors',
                  onRowClick && 'cursor-pointer',
                  highlightCondition?.(item) && 'bg-[#fdf1ef]'
                )}
              >
                {columns.map((col) => (
                  <td 
                    key={col.key}
                    className={cn(
                      'px-4 py-3 border-b border-[#e4ebe5] text-[13px] align-middle',
                      col.className
                    )}
                  >
                    {col.render 
                      ? col.render(item)
                      : String((item as Record<string, unknown>)[col.key] ?? '')
                    }
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Cell components
export function CellMain({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <div className="font-semibold">{title}</div>
      {subtitle && <div className="text-[11px] text-[#546459] mt-0.5">{subtitle}</div>}
    </div>
  )
}

export function CellCode({ children }: { children: ReactNode }) {
  return <span className="text-[#006d3c] font-semibold text-xs">{children}</span>
}

export function CellMuted({ children }: { children: ReactNode }) {
  return <span className="text-[#546459] text-xs">{children}</span>
}

export function CellBold({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('font-bold', className)}>{children}</span>
}
