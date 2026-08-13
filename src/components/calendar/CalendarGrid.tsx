import { useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { NotebookPen } from 'lucide-react'
import { useApp } from '../../contexts/AppContext'
import type { Appointment, CalendarView, WeekdayIndex } from '../../types'
import {
  getWeekDates,
  isSameDay,
  timeToMinutes,
  minutesToTime,
  formatWeekdayShort,
  formatDayNumber,
  toISODate,
  getBusinessHoursWarning,
  getEffectiveStatus,
} from '../../utils/date'
import { getActivityColor } from '../../utils/colors'

const SLOT_MINUTES = 30
const SLOT_HEIGHT = 40
const DRAG_THRESHOLD = 6
const RANGE_PADDING_MINUTES = 60
const DAY_MINUTES = 24 * 60

interface CalendarGridProps {
  view: CalendarView
  anchorDate: Date
  onCreateSlot: (date: string, time: string) => void
  onEditAppointment: (appointment: Appointment) => void
}

interface DragState {
  appointmentId: string
  pointerId: number
  startClientX: number
  startClientY: number
  originalTop: number
  originalDate: string
  moved: boolean
}

function findColumnDate(clientX: number, clientY: number): string | null {
  const element = document.elementFromPoint(clientX, clientY)
  const column = element?.closest('[data-day-column]') as HTMLElement | null
  return column?.dataset.dayColumn ?? null
}

export default function CalendarGrid({ view, anchorDate, onCreateSlot, onEditAppointment }: CalendarGridProps) {
  const { profile, customers, activities, appointments, evolutions, updateAppointment } = useApp()
  const { startTime, endTime, workingDays } = profile.businessHours

  const dates = view === 'day' ? [anchorDate] : getWeekDates(anchorDate)
  const dateISOs = dates.map(toISODate)
  const businessStartMinutes = timeToMinutes(startTime)
  const businessEndMinutes = timeToMinutes(endTime)

  const visibleAppointments = appointments.filter((a) => dateISOs.includes(a.date))
  const earliestMinutes = visibleAppointments.reduce(
    (min, a) => Math.min(min, timeToMinutes(a.startTime)),
    businessStartMinutes
  )
  const latestMinutes = visibleAppointments.reduce(
    (max, a) => Math.max(max, timeToMinutes(a.startTime) + a.durationMinutes),
    businessEndMinutes
  )

  const rangeStartMinutes = Math.max(
    0,
    Math.floor((Math.min(businessStartMinutes, earliestMinutes) - RANGE_PADDING_MINUTES) / 60) * 60
  )
  const rangeEndMinutes = Math.min(
    DAY_MINUTES,
    Math.ceil((Math.max(businessEndMinutes, latestMinutes) + RANGE_PADDING_MINUTES) / 60) * 60
  )

  const slotCount = Math.max(1, Math.round((rangeEndMinutes - rangeStartMinutes) / SLOT_MINUTES))
  const gridHeight = slotCount * SLOT_HEIGHT
  const activityIds = activities.map((a) => a.id)

  const now = new Date()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const showNowLine = nowMinutes >= rangeStartMinutes && nowMinutes <= rangeEndMinutes

  const scrollRef = useRef<HTMLDivElement>(null)
  const todayColumnRef = useRef<HTMLDivElement>(null)

  const dragStateRef = useRef<DragState | null>(null)
  const suppressClickRef = useRef(false)
  // dx/dy are raw pixel offsets used purely for the visual drag (CSS transform); the
  // element never reparents between columns, so pointer capture survives the whole gesture.
  const [dragPreview, setDragPreview] = useState<{ id: string; dx: number; dy: number; date: string } | null>(null)

  useLayoutEffect(() => {
    const container = scrollRef.current
    const column = todayColumnRef.current
    if (!container) return

    if (column) {
      const containerRect = container.getBoundingClientRect()
      const columnRect = column.getBoundingClientRect()
      const offset = columnRect.left - containerRect.left
      const target = container.scrollLeft + offset - (container.clientWidth - column.clientWidth) / 2
      const maxScroll = Math.max(container.scrollWidth - container.clientWidth, 0)
      container.scrollLeft = Math.min(Math.max(target, 0), maxScroll)
    } else if (view === 'week') {
      container.scrollLeft = 0
    }
  }, [view, anchorDate])

  function customerName(id: string) {
    return customers.find((c) => c.id === id)?.name ?? 'Cliente removido'
  }

  function activityName(id: string) {
    return activities.find((a) => a.id === id)?.name ?? 'Atividade removida'
  }

  function needsEvolution(appointment: Appointment) {
    if (getEffectiveStatus(appointment) !== 'concluido') return false
    const activity = activities.find((a) => a.id === appointment.activityId)
    if (!activity?.requiresEvolution) return false
    return !evolutions.some((e) => e.appointmentId === appointment.id)
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>, appointment: Appointment, originalTop: number) {
    if (dragStateRef.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStateRef.current = {
      appointmentId: appointment.id,
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      originalTop,
      originalDate: appointment.date,
      moved: false,
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragStateRef.current
    if (!drag || event.pointerId !== drag.pointerId) return

    const dx = event.clientX - drag.startClientX
    const dy = event.clientY - drag.startClientY
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return

    drag.moved = true
    suppressClickRef.current = true
    event.preventDefault()

    const targetDate = findColumnDate(event.clientX, event.clientY) ?? drag.originalDate
    setDragPreview({ id: drag.appointmentId, dx, dy, date: targetDate })
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>, appointment: Appointment, appointmentHeight: number) {
    const drag = dragStateRef.current
    if (!drag || event.pointerId !== drag.pointerId) return
    event.currentTarget.releasePointerCapture(event.pointerId)
    dragStateRef.current = null
    setDragPreview(null)

    if (drag.moved) {
      const dy = event.clientY - drag.startClientY
      const rawTop = drag.originalTop + dy
      const snapped = Math.round(rawTop / SLOT_HEIGHT) * SLOT_HEIGHT
      const clamped = Math.min(Math.max(snapped, 0), Math.max(gridHeight - appointmentHeight, 0))
      const newStartTime = minutesToTime(rangeStartMinutes + (clamped / SLOT_HEIGHT) * SLOT_MINUTES)
      const newDate = findColumnDate(event.clientX, event.clientY) ?? drag.originalDate

      if (newDate !== appointment.date || newStartTime !== appointment.startTime) {
        const warning = getBusinessHoursWarning(newDate, newStartTime, appointment.durationMinutes, profile.businessHours)
        if (!warning || window.confirm(warning)) {
          const result = updateAppointment(appointment.id, {
            customerId: appointment.customerId,
            activityId: appointment.activityId,
            date: newDate,
            startTime: newStartTime,
            durationMinutes: appointment.durationMinutes,
            status: appointment.status,
          })
          if (!result.ok) {
            window.alert(result.error ?? 'Não foi possível mover o agendamento.')
          }
        }
      }
    }

    setTimeout(() => {
      suppressClickRef.current = false
    }, 0)
  }

  function handlePointerCancel() {
    dragStateRef.current = null
    setDragPreview(null)
  }

  return (
    <div ref={scrollRef} className="flex overflow-x-auto">
      <div className="flex flex-1">
        <div className="w-11 shrink-0 sm:w-16">
          <div className="flex h-14 items-end pb-2">
            <span className="text-[10px] font-medium text-slate-400 sm:text-xs">Horário</span>
          </div>
          {Array.from({ length: slotCount }, (_, i) => rangeStartMinutes + i * SLOT_MINUTES)
            .filter((m) => m % 60 === 0)
            .map((minutes) => (
              <div key={minutes} style={{ height: SLOT_HEIGHT * 2 }} className="relative pr-1.5 text-right sm:pr-3">
                <span className="absolute right-1.5 top-0 -translate-y-1/2 text-[10px] text-slate-400 sm:right-3 sm:text-xs">
                  {minutesToTime(minutes)}
                </span>
              </div>
            ))}
        </div>

        <div className="relative flex flex-1">
          {dates.map((date) => {
            const isToday = isSameDay(date, now)
            const isWorkingDay = workingDays.includes(date.getDay() as WeekdayIndex)
            const dateISO = toISODate(date)
            const dayAppointments = appointments.filter((a) => a.date === dateISO)
            const isDropTarget = dragPreview !== null && dragPreview.date === dateISO

            return (
              <div
                key={dateISO}
                ref={isToday ? todayColumnRef : undefined}
                data-day-column={dateISO}
                className={`flex-1 border-l border-slate-100 first:border-l-0 ${view === 'week' ? 'min-w-[150px] sm:min-w-0' : ''}`}
              >
                <div className={`flex h-14 flex-col items-center justify-center gap-0.5 ${isWorkingDay ? '' : 'bg-slate-200'}`}>
                  <span className="text-xs font-medium text-slate-400">{formatWeekdayShort(date)}</span>
                  <span
                    className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-sm font-semibold ${
                      isToday ? 'bg-brand-pink text-sidebar' : 'text-slate-700'
                    }`}
                  >
                    {formatDayNumber(date)}
                  </span>
                </div>

                <div className={`relative ${isDropTarget ? 'bg-brand-pink/10' : ''}`} style={{ height: gridHeight }}>
                  {Array.from({ length: slotCount }, (_, i) => rangeStartMinutes + i * SLOT_MINUTES).map((minutes) => {
                    const muted = !isWorkingDay || minutes < businessStartMinutes || minutes >= businessEndMinutes
                    return (
                      <button
                        key={minutes}
                        type="button"
                        onClick={() => onCreateSlot(dateISO, minutesToTime(minutes))}
                        style={{ height: SLOT_HEIGHT }}
                        className={`block w-full border-b text-left ${
                          minutes % 60 === 0 ? 'border-slate-100' : 'border-slate-50'
                        } ${muted ? 'bg-slate-200 hover:bg-slate-300' : 'hover:bg-brand-pink/5'}`}
                      />
                    )
                  })}

                  {dayAppointments.map((appointment) => {
                    const color = getActivityColor(appointment.activityId, activityIds)
                    const top = (timeToMinutes(appointment.startTime) - rangeStartMinutes) * (SLOT_HEIGHT / SLOT_MINUTES)
                    const height = appointment.durationMinutes * (SLOT_HEIGHT / SLOT_MINUTES)
                    const isDragging = dragPreview?.id === appointment.id

                    return (
                      <div
                        key={appointment.id}
                        role="button"
                        tabIndex={0}
                        onPointerDown={(e) => handlePointerDown(e, appointment, top)}
                        onPointerMove={handlePointerMove}
                        onPointerUp={(e) => handlePointerUp(e, appointment, height)}
                        onPointerCancel={handlePointerCancel}
                        onClick={() => {
                          if (suppressClickRef.current) return
                          onEditAppointment(appointment)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            onEditAppointment(appointment)
                          }
                        }}
                        style={{
                          top,
                          height,
                          left: 4,
                          right: 4,
                          minHeight: 32,
                          touchAction: 'none',
                          ...(isDragging
                            ? { transform: `translate(${dragPreview.dx}px, ${dragPreview.dy}px)`, pointerEvents: 'none' as const }
                            : {}),
                        }}
                        className={`absolute overflow-hidden rounded-xl px-2.5 py-1.5 text-left ${color.bg} ${color.text} ${
                          isDragging ? 'z-20 cursor-grabbing shadow-lg' : 'cursor-grab'
                        } ${appointment.status === 'cancelado' ? 'opacity-50' : ''}`}
                      >
                        <p
                          className={`truncate text-xs font-semibold leading-tight ${
                            appointment.status === 'cancelado' ? 'line-through' : ''
                          }`}
                        >
                          {customerName(appointment.customerId)}
                        </p>
                        <p
                          className={`truncate text-[11px] opacity-80 ${
                            appointment.status === 'cancelado' ? 'line-through' : ''
                          }`}
                        >
                          {activityName(appointment.activityId)} · {appointment.startTime}
                        </p>
                        {needsEvolution(appointment) && (
                          <span
                            title="Evolução pendente"
                            className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-white"
                          >
                            <NotebookPen size={10} />
                          </span>
                        )}
                      </div>
                    )
                  })}

                  {showNowLine && isSameDay(date, now) && (
                    <div
                      style={{ top: (nowMinutes - rangeStartMinutes) * (SLOT_HEIGHT / SLOT_MINUTES) }}
                      className="pointer-events-none absolute left-0 right-0 z-10 flex items-center"
                    >
                      <span className="-ml-1.5 h-3 w-3 rounded-full bg-brand-pink" />
                      <span className="h-px flex-1 bg-timeline/70" />
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
