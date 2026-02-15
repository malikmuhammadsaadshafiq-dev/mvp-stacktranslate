'use client'

import { useEffect } from 'react'

interface Props {
  message: string
  type: 'success' | 'error'
  onClose: () => void
}

export function Toast({ message, type, onClose }: Props) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-2 fade-in duration-150">
      <div className={`flex items-center gap-2 px-4 py-3 rounded-lg border ${
        type === 'success' 
          ? 'bg-[#141414] border-[#30a46c]/30 text-[#30a46c]' 
          : 'bg-[#141414] border-[#e5484d]/30 text-[#e5484d]'
      }`}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          {type === 'success' ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          )}
        </svg>
        <span className="text-[13px] font-medium text-white">{message}</span>
      </div>
    </div>
  )
}