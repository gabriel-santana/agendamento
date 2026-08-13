import { createContext, useContext, type ReactNode } from 'react'
import type { Activity, Appointment, Customer, Evolution, UserProfile } from '../types'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { DEFAULT_PROFILE, MOCK_ACTIVITIES, MOCK_APPOINTMENTS, MOCK_CUSTOMERS, MOCK_EVOLUTIONS } from '../data/mockData'
import { generateId } from '../utils/id'
import { rangesOverlap, timeToMinutes } from '../utils/date'

interface AppContextValue {
  profile: UserProfile
  completeOnboarding: (data: { businessName: string; workingDays: number[]; startTime: string; endTime: string }) => void
  completeTour: () => void
  restartTour: () => void

  customers: Customer[]
  addCustomer: (data: Omit<Customer, 'id' | 'createdAt'>) => void
  updateCustomer: (id: string, data: Omit<Customer, 'id' | 'createdAt'>) => void
  deleteCustomer: (id: string) => void

  activities: Activity[]
  addActivity: (data: Omit<Activity, 'id' | 'createdAt'>) => void
  updateActivity: (id: string, data: Omit<Activity, 'id' | 'createdAt'>) => void
  deleteActivity: (id: string) => void

  appointments: Appointment[]
  addAppointment: (data: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => { ok: boolean; error?: string }
  updateAppointment: (id: string, data: Omit<Appointment, 'id' | 'createdAt'>) => { ok: boolean; error?: string }
  deleteAppointment: (id: string) => void
  hasConflict: (date: string, startTime: string, durationMinutes: number, excludeId?: string) => boolean

  evolutions: Evolution[]
  addEvolution: (data: Omit<Evolution, 'id' | 'createdAt'>) => void
  updateEvolution: (id: string, data: Omit<Evolution, 'id' | 'createdAt'>) => void
  deleteEvolution: (id: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useLocalStorage<UserProfile>('agendamento:profile', DEFAULT_PROFILE)
  const [customers, setCustomers] = useLocalStorage<Customer[]>('agendamento:customers', MOCK_CUSTOMERS)
  const [activities, setActivities] = useLocalStorage<Activity[]>('agendamento:activities', MOCK_ACTIVITIES)
  const [appointments, setAppointments] = useLocalStorage<Appointment[]>('agendamento:appointments', MOCK_APPOINTMENTS)
  const [evolutions, setEvolutions] = useLocalStorage<Evolution[]>('agendamento:evolutions', MOCK_EVOLUTIONS)

  function completeOnboarding(data: { businessName: string; workingDays: number[]; startTime: string; endTime: string }) {
    setProfile({
      ...profile,
      businessName: data.businessName,
      businessHours: {
        workingDays: data.workingDays as UserProfile['businessHours']['workingDays'],
        startTime: data.startTime,
        endTime: data.endTime,
      },
      onboardingCompleted: true,
    })
  }

  function completeTour() {
    setProfile({ ...profile, tourCompleted: true })
  }

  function restartTour() {
    setProfile({ ...profile, tourCompleted: false })
  }

  function addCustomer(data: Omit<Customer, 'id' | 'createdAt'>) {
    setCustomers([...customers, { ...data, id: generateId(), createdAt: new Date().toISOString() }])
  }

  function updateCustomer(id: string, data: Omit<Customer, 'id' | 'createdAt'>) {
    setCustomers(customers.map((c) => (c.id === id ? { ...c, ...data } : c)))
  }

  function deleteCustomer(id: string) {
    setCustomers(customers.filter((c) => c.id !== id))
    setAppointments(appointments.filter((a) => a.customerId !== id))
    setEvolutions(evolutions.filter((e) => e.customerId !== id))
  }

  function addActivity(data: Omit<Activity, 'id' | 'createdAt'>) {
    setActivities([...activities, { ...data, id: generateId(), createdAt: new Date().toISOString() }])
  }

  function updateActivity(id: string, data: Omit<Activity, 'id' | 'createdAt'>) {
    setActivities(activities.map((a) => (a.id === id ? { ...a, ...data } : a)))
  }

  function deleteActivity(id: string) {
    setActivities(activities.filter((a) => a.id !== id))
    setAppointments(appointments.filter((a) => a.activityId !== id))
  }

  function hasConflict(date: string, startTime: string, durationMinutes: number, excludeId?: string) {
    const start = timeToMinutes(startTime)
    const end = start + durationMinutes
    return appointments.some((appointment) => {
      if (appointment.id === excludeId) return false
      if (appointment.date !== date) return false
      if (appointment.status === 'cancelado') return false
      const existingStart = timeToMinutes(appointment.startTime)
      const existingEnd = existingStart + appointment.durationMinutes
      return rangesOverlap(start, end, existingStart, existingEnd)
    })
  }

  function addAppointment(data: Omit<Appointment, 'id' | 'createdAt' | 'status'>) {
    if (hasConflict(data.date, data.startTime, data.durationMinutes)) {
      return { ok: false, error: 'Já existe um agendamento nesse horário.' }
    }
    setAppointments([
      ...appointments,
      {
        ...data,
        id: generateId(),
        status: 'agendado',
        createdAt: new Date().toISOString(),
      },
    ])
    return { ok: true }
  }

  function updateAppointment(id: string, data: Omit<Appointment, 'id' | 'createdAt'>) {
    if (data.status !== 'cancelado' && hasConflict(data.date, data.startTime, data.durationMinutes, id)) {
      return { ok: false, error: 'Já existe um agendamento nesse horário.' }
    }
    setAppointments(appointments.map((a) => (a.id === id ? { ...a, ...data } : a)))
    return { ok: true }
  }

  function deleteAppointment(id: string) {
    setAppointments(appointments.filter((a) => a.id !== id))
    setEvolutions(evolutions.filter((e) => e.appointmentId !== id))
  }

  function addEvolution(data: Omit<Evolution, 'id' | 'createdAt'>) {
    setEvolutions([...evolutions, { ...data, id: generateId(), createdAt: new Date().toISOString() }])
  }

  function updateEvolution(id: string, data: Omit<Evolution, 'id' | 'createdAt'>) {
    setEvolutions(evolutions.map((e) => (e.id === id ? { ...e, ...data } : e)))
  }

  function deleteEvolution(id: string) {
    setEvolutions(evolutions.filter((e) => e.id !== id))
  }

  const value: AppContextValue = {
    profile,
    completeOnboarding,
    completeTour,
    restartTour,
    customers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    activities,
    addActivity,
    updateActivity,
    deleteActivity,
    appointments,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    hasConflict,
    evolutions,
    addEvolution,
    updateEvolution,
    deleteEvolution,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp deve ser usado dentro de um AppProvider')
  return ctx
}
