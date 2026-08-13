export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface BusinessHours {
  workingDays: WeekdayIndex[]
  startTime: string
  endTime: string
}

export interface UserProfile {
  businessName: string
  businessHours: BusinessHours
  onboardingCompleted: boolean
  tourCompleted: boolean
}

export interface Customer {
  id: string
  name: string
  phone: string
  email?: string
  birthDate?: string
  notes?: string
  createdAt: string
}

export interface Activity {
  id: string
  name: string
  durationMinutes: number
  price: number
  requiresEvolution: boolean
  createdAt: string
}

export type AppointmentStatus = 'agendado' | 'concluido' | 'cancelado'

export interface Appointment {
  id: string
  customerId: string
  activityId: string
  date: string
  startTime: string
  durationMinutes: number
  status: AppointmentStatus
  createdAt: string
}

export interface Evolution {
  id: string
  customerId: string
  appointmentId: string
  date: string
  notes: string
  createdAt: string
}

export type CalendarView = 'day' | 'week' | 'month'
