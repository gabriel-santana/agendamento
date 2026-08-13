import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import type { CalendarView } from '../../types'

const OPTIONS: { value: CalendarView; label: string }[] = [
  { value: 'day', label: 'Dia' },
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mês' },
]

interface ViewSwitcherProps {
  view: CalendarView
  onChange: (view: CalendarView) => void
}

export default function ViewSwitcher({ view, onChange }: ViewSwitcherProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  const currentLabel = OPTIONS.find((option) => option.value === view)?.label ?? ''

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-xl bg-sidebar px-4 py-2.5 text-sm font-semibold text-white"
      >
        {currentLabel}
        <ChevronDown size={15} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-20 mt-2 w-36 overflow-hidden rounded-2xl border border-slate-100 bg-white py-1 shadow-lg">
          {OPTIONS.map((option) => {
            const active = option.value === view
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                }}
                className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm font-medium ${
                  active ? 'text-brand-pink' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {option.label}
                {active && <Check size={15} />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
