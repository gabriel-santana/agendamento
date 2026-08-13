import { useState } from 'react'
import AgendaHeader from '../components/calendar/AgendaHeader'
import LegendBar from '../components/calendar/LegendBar'
import CalendarGrid from '../components/calendar/CalendarGrid'
import MonthGrid from '../components/calendar/MonthGrid'
import AppointmentFormModal from '../components/calendar/AppointmentFormModal'
import type { Appointment, CalendarView } from '../types'
import { addDays, addMonths, toISODate } from '../utils/date'

const DESKTOP_BREAKPOINT = 768

function getDefaultView(): CalendarView {
  if (typeof window === 'undefined') return 'day'
  return window.innerWidth >= DESKTOP_BREAKPOINT ? 'week' : 'day'
}

export default function AgendaPage() {
  const [view, setView] = useState<CalendarView>(getDefaultView)
  const [anchorDate, setAnchorDate] = useState(new Date())
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Appointment | null>(null)
  const [slot, setSlot] = useState({ date: toISODate(new Date()), time: '09:00' })

  function goPrev() {
    setAnchorDate((prev) => (view === 'day' ? addDays(prev, -1) : view === 'week' ? addDays(prev, -7) : addMonths(prev, -1)))
  }

  function goNext() {
    setAnchorDate((prev) => (view === 'day' ? addDays(prev, 1) : view === 'week' ? addDays(prev, 7) : addMonths(prev, 1)))
  }

  function goToday() {
    setAnchorDate(new Date())
  }

  function openNewAppointment() {
    setEditing(null)
    setSlot({ date: toISODate(anchorDate), time: '09:00' })
    setModalOpen(true)
  }

  function handleCreateSlot(date: string, time: string) {
    setEditing(null)
    setSlot({ date, time })
    setModalOpen(true)
  }

  function handleEditAppointment(appointment: Appointment) {
    setEditing(appointment)
    setModalOpen(true)
  }

  function handleSelectDay(date: Date) {
    setAnchorDate(date)
    setView('day')
  }

  return (
    <div className="flex flex-col gap-5">
      <AgendaHeader
        view={view}
        onViewChange={setView}
        anchorDate={anchorDate}
        onPrev={goPrev}
        onNext={goNext}
        onToday={goToday}
        onNewAppointment={openNewAppointment}
      />
      <LegendBar />

      {view === 'month' ? (
        <MonthGrid anchorDate={anchorDate} onSelectDay={handleSelectDay} onEditAppointment={handleEditAppointment} />
      ) : (
        <CalendarGrid
          view={view}
          anchorDate={anchorDate}
          onCreateSlot={handleCreateSlot}
          onEditAppointment={handleEditAppointment}
        />
      )}

      <AppointmentFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        appointment={editing}
        initialDate={slot.date}
        initialTime={slot.time}
      />
    </div>
  )
}
