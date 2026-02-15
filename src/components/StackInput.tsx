'use client'

import { useState } from 'react'

interface Props {
  onSubmit: (trace: string) => void
  loading: boolean
}

export function StackInput({ onSubmit, loading }: Props) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!value.trim()) {
      setError('Stack trace is required')
      return
    }
    if (value.length < 10) {
      setError('Please enter a valid stack trace (min 10 characters)')
      return
    }
    setError('')
    onSubmit(value)
    setValue('')
  }

  return (
    <form onSubmit={handleSubmit} className="bg-[#141414] rounded-[20px] border border-white/[.08] p-4 space-y-3">
      <div>
        <label className="block text-white text-[13px] font-medium mb-2">Paste Stack Trace</label>
        <textarea
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            if (error) setError('')
          }}
          placeholder="e.g., Error: Cannot find module 'express' at Function.Module._resolveFilename..."
          rows={4}
          className="w-full px-3 py-2 rounded-lg bg-[#0a0a0a] border border-white/[.08] text-white text-[13px] placeholder:text-white/40 focus:border-[#a78bfa] focus:outline-none transition-colors resize-none font-mono"
        />
        {error && <div className="text-[#e5484d] text-[12px] mt-1">{error}</div>}
      </div>
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="h-8 px-4 bg-white text-black font-medium rounded-full text-[13px] hover:bg-gray-200 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Analyzing...
            </>
          ) : (
            'Analyze Trace'
          )}
        </button>
      </div>
    </form>
  )
}