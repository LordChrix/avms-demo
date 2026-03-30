'use client'

import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
  small?: boolean
}

export function Modal({ open, onClose, title, children, footer, wide, small }: ModalProps) {
  if (!open) return null
  
  return (
    <div 
      className="fixed inset-0 bg-[rgba(0,20,8,0.5)] z-[400] flex items-center justify-center backdrop-blur-sm p-5 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div 
        className={cn(
          'bg-white rounded-xl w-full max-h-[calc(100vh-40px)] overflow-y-auto shadow-2xl',
          wide ? 'max-w-[820px]' : small ? 'max-w-[440px]' : 'max-w-[620px]'
        )}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#d0dbd2] sticky top-0 bg-white z-10">
          <h3 className="text-base font-bold">{title}</h3>
          <button 
            onClick={onClose}
            className="text-xl text-[#546459] hover:text-[#0f1f12] transition-colors p-1"
          >
            ✕
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
        {footer && (
          <div className="px-6 py-4 border-t border-[#d0dbd2] flex justify-end gap-3 sticky bottom-0 bg-white">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
