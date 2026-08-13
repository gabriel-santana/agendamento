import type { Activity, Appointment, Customer, Evolution, UserProfile } from '../types'

export const DEFAULT_PROFILE: UserProfile = {
  businessName: '',
  businessHours: {
    workingDays: [1, 2, 3, 4, 5],
    startTime: '08:00',
    endTime: '19:00',
  },
  onboardingCompleted: false,
  tourCompleted: false,
}

export const MOCK_CUSTOMERS: Customer[] = []
export const MOCK_ACTIVITIES: Activity[] = []
export const MOCK_APPOINTMENTS: Appointment[] = []
export const MOCK_EVOLUTIONS: Evolution[] = []
