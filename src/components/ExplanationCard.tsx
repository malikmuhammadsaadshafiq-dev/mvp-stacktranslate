'use client'

import { useState } from 'react'

interface StackItem {
  id: string
  rawTrace: string
  errorType: string
  filePath: string
  explanation: string
  fix: string
  docsUrl: string
  timestamp: string
  resolved: boolean
  language: string
}

interface Props {
  item: StackItem
  onDelete: () => void
  onToggleResolved: () => void
}

export function ExplanationCard({ item, onDelete, onToggleResolved }: Props) {
  const [copied, setCopied] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const copyFix = () => {
    navigator.clipboard.writeText(item.fix)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const copyTrace = () => {
    navigator.clipboard.writeText(item.rawTrace)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-[#141414] rounded-[20px] border border-white/[.08] p-4 hover:border-white/[.15] transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
            item.resolved ? 'bg-[#30a46c]/20 text-[#30a46c]' : 'bg-[#f0a000]/20 text-[#f0a000]'
          }`}>
            {item.resolved ? 'Resolved' : 'Open'}
          </span>
          <span className="text-white/40 text-[11px]">{item.language}</span>
        </div>
        <div className="flex gap-1">
          <button
            onClick={onToggleResolved}
            className="p-1.5 rounded-lg hover:bg-white/5 text-white/60 hover:text-white transition-colors"
            title={item.resolved ? 'Mark as open' : 'Mark as resolved'}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.resolved ? "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" : "M5 13l4 4L19 7"} />
            </svg>
          </button>
          <button
            onClick={copyTrace}
            className="p-1.5 rounded-lg hover:bg-white/5 text-white/60 hover:text-white transition-colors"
            title="Copy raw trace"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg hover:bg-white/5 text-white/60 hover:text-[#e5484d] transition-colors"
            title="Delete"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <div className="text-white font-medium text-sm mb-1">{item.errorType}</div>
          <div className="text-white/40 text-[11px] font-mono mb-2">{item.filePath}</div>
          <div 
            onClick={() => setExpanded(!expanded)}
            className="text-white/60 text-[12px] font-mono bg-[#0a0a0a] rounded-lg p-2 border border-white/[.08] overflow-x-auto cursor-pointer hover:border-white/[.12] transition-colors"
          >
            {expanded ? item.rawTrace : item.rawTrace.substring(0, 120) + (item.rawTrace.length > 120 ? '...' : '')}
          </div>
        </div>

        <div>
          <div className="text-white/40 text-[11px] uppercase tracking-wider mb-1">Explanation</div>
          <p className="text-white/80 text-[13px] leading-relaxed">{item.explanation}</p>
        </div>

        <div>
          <div className="text-white/40 text-[11px] uppercase tracking-wider mb-1">Suggested Fix</div>
          <div className="bg-[#0a0a0a] rounded-lg p-3 border border-white/[.08]">
            <code className="text-[#a78bfa] text-[12px] font-mono">{item.fix}</code>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <a
            href={item.docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#a78bfa] text-[12px] hover:underline flex items-center gap-1"
          >
            View Documentation
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
          <button
            onClick={copyFix}
            className="h-7 px-3 bg-white/5 border border-white/[.08] text-white text-[12px] rounded-full hover:bg-white/10 active:scale-95 transition-all"
          >
            {copied ? 'Copied!' : 'Copy Fix'}
          </button>
        </div>
      </div>
    </div>
  )
}