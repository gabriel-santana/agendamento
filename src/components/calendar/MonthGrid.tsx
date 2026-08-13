import { NotebookPen } from 'lucide-react'
import { useApp } from '../../contexts/AppContext'
import type { Appointment } from '../../types'
import { getEffectiveStatus, getMonthGridDates, isSameDay, toISODate } from '../../utils/date'
import { getActivityColor } from '../../utils/colors'

const WEEKDAY_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
const MAX_VISIBLE_CHIPS = 3
const MAX_VISIBLE_DOTS = 4

interface MonthGridProps {
  anchorDate: Date
  onSelectDay: (date: Date) => void
  onEditAppointment: (appointment: Appointment) => void
}

export default function MonthGrid({ anchorDate, onSelectDay, onEditAppointment }: MonthGridProps) {
  const { customers, activities, appointments, evolutions } = useApp()
  const days = getMonthGridDates(anchorDate)
  const activityIds = activities.map((a) => a.id)
  const now = new Date()
  const currentMonth = anchorDate.getMonth()

  function customerName(id: string) {
    return customers.find((c) => c.id === id)?.name ?? 'Cliente removido'
  }

  function needsEvolution(appointment: Appointment) {
    if (getEffectiveStatus(appointment) !== 'concluido') return false
    const activity = activities.find((a) => a.id === appointment.activityId)
    if (!activity?.requiresEvolution) return false
    return !evolutions.some((e) => e.appointmentId === appointment.id)
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100">
      <div className="grid grid-cols-7 bg-slate-50">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="px-1 py-2 text-center text-[10px] font-medium text-slate-400 sm:text-xs">
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((date, index) => {
          const dateISO = toISODate(date)
          const isToday = isSameDay(date, now)
          const inCurrentMonth = date.getMonth() === currentMonth
          const isFirstCol = index % 7 === 0
          const isFirstRow = index < 7

          const dayAppointments = appointments
            .filter((a) => a.date === dateISO)
            .sort((a, b) => a.startTime.localeCompare(b.startTime))
          const visibleChips = dayAppointments.slice(0, MAX_VISIBLE_CHIPS)
          const chipOverflow = dayAppointments.length - visibleChips.length
          const visibleDots = dayAppointments.slice(0, MAX_VISIBLE_DOTS)
          const dotOverflow = dayAppointments.length - visibleDots.length

          return (
            <div
              key={dateISO}
              onClick={() => onSelectDay(date)}
              className={`flex min-h-[68px] cursor-pointer flex-col gap-1 border-slate-100 p-1.5 hover:bg-slate-50/60 sm:min-h-[110px] sm:p-2 ${
                isFirstCol ? '' : 'border-l'
              } ${isFirstRow ? '' : 'border-t'} ${inCurrentMonth ? '' : 'bg-slate-50/40'}`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                  isToday ? 'bg-brand-pink text-sidebar' : inCurrentMonth ? 'text-slate-700' : 'text-slate-300'
                }`}
              >
                {date.getDate()}
              </span>

              <div className="flex flex-wrap gap-1 sm:hidden">
                {visibleDots.map((appointment) => {
                  const color = getActivityColor(appointment.activityId, activityIds)
                  return (
                    <span
                      key={appointment.id}
                      className={`h-1.5 w-1.5 rounded-full ${color.dot} ${
                        needsEvolution(appointment) ? 'ring-2 ring-amber-400' : ''
                      } ${appointment.status === 'cancelado' ? 'opacity-40' : ''}`}
                    />
                  )
                })}
                {dotOverflow > 0 && <span className="text-[9px] font-medium text-slate-400">+{dotOverflow}</span>}
              </div>

              <div className="hidden flex-col gap-1 sm:flex">
                {visibleChips.map((appointment) => {
                  const color = getActivityColor(appointment.activityId, activityIds)
                  return (
                    <button
                      key={appointment.id}
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        onEditAppointment(appointment)
                      }}
                      className={`flex items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-left text-[10px] font-medium ${color.bg} ${color.text} ${
                        appointment.status === 'cancelado' ? 'opacity-50' : ''
                      }`}
                    >
                      <span className={`truncate ${appointment.status === 'cancelado' ? 'line-through' : ''}`}>
                        {appointment.startTime} {customerName(appointment.customerId)}
                      </span>
                      {needsEvolution(appointment) && <NotebookPen size={9} className="shrink-0" />}
                    </button>
                  )
                })}
                {chipOverflow > 0 && (
                  <span className="px-1.5 text-[10px] font-medium text-slate-400">+{chipOverflow} mais</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
