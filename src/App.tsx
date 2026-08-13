import { useState } from 'react'
import { AppProvider, useApp } from './contexts/AppContext'
import Sidebar from './components/layout/Sidebar'
import OnboardingScreen from './components/onboarding/OnboardingScreen'
import AgendaPage from './pages/AgendaPage'
import CustomersPage from './pages/CustomersPage'
import ActivitiesPage from './pages/ActivitiesPage'
import EvolutionsPage from './pages/EvolutionsPage'
import SettingsPage from './pages/SettingsPage'
import TourGuide from './components/tour/TourGuide'

export type Page = 'agenda' | 'customers' | 'activities' | 'evolutions' | 'settings'

function Shell() {
  const { profile } = useApp()
  const [page, setPage] = useState<Page>('agenda')

  if (!profile.onboardingCompleted) {
    return <OnboardingScreen />
  }

  return (
    <div className="flex h-dvh w-full bg-app-bg">
      <div className="flex h-full w-full overflow-hidden">
        <Sidebar page={page} onNavigate={setPage} />

        <main className="flex-1 overflow-y-auto bg-app-surface p-4 pb-24 sm:p-6 md:p-8 md:pb-8">
          {page === 'agenda' && <AgendaPage />}
          {page === 'customers' && <CustomersPage />}
          {page === 'activities' && <ActivitiesPage />}
          {page === 'evolutions' && <EvolutionsPage />}
          {page === 'settings' && <SettingsPage />}
        </main>
      </div>

      {!profile.tourCompleted && <TourGuide page={page} onNavigate={setPage} />}
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
