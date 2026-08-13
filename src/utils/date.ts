import type { Appointment, AppointmentStatus, BusinessHours, WeekdayIndex } from '../types'

const WEEKDAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const WEEKDAY_FULL = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado']
const MONTH_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
const MONTH_FULL = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export function startOfWeek(date: Date): Date {
  const result = new Date(date)
  const day = result.getDay()
  const diff = day === 0 ? -6 : 1 - day
  result.setDate(result.getDate() + diff)
  result.setHours(0, 0, 0, 0)
  return result
}

export function getWeekDates(date: Date): Date[] {
  const start = startOfWeek(date)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function addMonths(date: Date, months: number): Date {
  const result = new Date(date)
  result.setDate(1)
  result.setMonth(result.getMonth() + months)
  return result
}

export function getMonthGridDates(date: Date): Date[] {
  const firstOfMonth = new Date(date.getFullYear(), date.getMonth(), 1)
  const lastOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0)
  const start = startOfWeek(firstOfMonth)
  const end = addDays(startOfWeek(lastOfMonth), 6)

  const days: Date[] = []
  for (let cursor = start; cursor <= end; cursor = addDays(cursor, 1)) {
    days.push(cursor)
  }
  return days
}

export function formatMonthLabel(date: Date): string {
  return `${MONTH_FULL[date.getMonth()]} ${date.getFullYear()}`
}

export function isSameDay(a: Date, b: Date): boolean {
  return toISODate(a) === toISODate(b)
}

export function formatWeekdayShort(date: Date): string {
  return WEEKDAY_SHORT[date.getDay()]
}

export function formatDayNumber(date: Date): string {
  return `${date.getDate()} ${MONTH_SHORT[date.getMonth()]}`
}

export function formatHeaderRange(dates: Date[]): string {
  if (dates.length === 1) return formatFullDate(dates[0])
  const first = dates[0]
  const last = dates[dates.length - 1]
  if (first.getMonth() === last.getMonth()) {
    return `${first.getDate()} - ${last.getDate()} ${MONTH_SHORT[first.getMonth()]}`
  }
  return `${formatDayNumber(first)} - ${formatDayNumber(last)}`
}

export function formatFullDate(date: Date): string {
  return `${formatWeekdayShort(date)}, ${formatDayNumber(date)}`
}

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60) % 24
  const minutes = totalMinutes % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export function rangesOverlap(startA: number, endA: number, startB: number, endB: number): boolean {
  return startA < endB && startB < endA
}

export function parseISODate(dateISO: string): Date {
  const [year, month, day] = dateISO.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/**
 * Status é derivado: 'concluido' nunca é definido manualmente, apenas calculado
 * quando o horário do atendimento (data + hora + duração) já passou.
 */
export function getEffectiveStatus(
  appointment: Pick<Appointment, 'date' | 'startTime' | 'durationMinutes' | 'status'>
): AppointmentStatus {
  if (appointment.status === 'cancelado') return 'cancelado'
  const end = parseISODate(appointment.date)
  end.setMinutes(timeToMinutes(appointment.startTime) + appointment.durationMinutes)
  return end.getTime() <= Date.now() ? 'concluido' : 'agendado'
}

function getWeekdayFromISO(dateISO: string): WeekdayIndex {
  return parseISODate(dateISO).getDay() as WeekdayIndex
}

export function getBusinessHoursWarning(
  dateISO: string,
  startTime: string,
  durationMinutes: number,
  businessHours: BusinessHours
): string | null {
  const weekday = getWeekdayFromISO(dateISO)
  if (!businessHours.workingDays.includes(weekday)) {
    return `Você normalmente não atende aos ${WEEKDAY_FULL[weekday]}s. Deseja agendar mesmo assim?`
  }

  const start = timeToMinutes(startTime)
  const end = start + durationMinutes
  const businessStart = timeToMinutes(businessHours.startTime)
  const businessEnd = timeToMinutes(businessHours.endTime)

  if (start < businessStart || end > businessEnd) {
    return `Esse horário está fora do expediente configurado (${businessHours.startTime} às ${businessHours.endTime}). Deseja agendar mesmo assim?`
  }

  return null
}
