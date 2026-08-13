import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import type { CalendarView } from '../../types'
import { formatHeaderRange, formatFullDate, formatMonthLabel, getWeekDates } from '../../utils/date'
import ViewSwitcher from './ViewSwitcher'

interface AgendaHeaderProps {
  view: CalendarView
  onViewChange: (view: CalendarView) => void
  anchorDate: Date
  onPrev: () => void
  onNext: () => void
  onToday: () => void
  onNewAppointment: () => void
}

export default function AgendaHeader({ view, onViewChange, anchorDate, onPrev, onNext, onToday, onNewAppointment }: AgendaHeaderProps) {
  const label =
    view === 'day'
      ? formatFullDate(anchorDate)
      : view === 'week'
        ? formatHeaderRange(getWeekDates(anchorDate))
        : formatMonthLabel(anchorDate)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        <h1 className="text-lg font-bold text-slate-800 sm:text-2xl">Agenda de Atendimentos</h1>

        <ViewSwitcher view={view} onChange={onViewChange} />
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <button
          data-tour="new-appointment-button"
          onClick={onNewAppointment}
          className="flex items-center gap-2 rounded-xl bg-brand-pink px-3.5 py-2.5 text-sm font-semibold text-sidebar hover:opacity-90 sm:px-4"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Novo agendamento</span>
          <span className="sm:hidden">Novo</span>
        </button>

        <button
          onClick={onToday}
          className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Hoje
        </button>

        <div className="flex items-center gap-1 rounded-full border border-slate-200 px-2 py-2 shadow-sm">
          <button onClick={onPrev} className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100">
            <ChevronLeft size={15} />
          </button>
          <span className="flex items-center gap-2 px-2 text-sm font-medium text-slate-700">
            <CalendarDays size={16} className="text-brand-pink" />
            {label}
          </span>
          <button onClick={onNext} className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100">
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
