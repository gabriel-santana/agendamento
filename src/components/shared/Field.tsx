import type { ReactNode } from 'react'

interface FieldProps {
  label: string
  children: ReactNode
  error?: string
}

export default function Field({ label, children, error }: FieldProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      {children}
      {error && <span className="text-xs font-medium text-rose-500">{error}</span>}
    </label>
  )
}

export const inputClass =
  'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition-colors focus:border-brand-pink focus:ring-2 focus:ring-brand-pink/30'
