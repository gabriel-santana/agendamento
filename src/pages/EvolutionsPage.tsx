import { useMemo, useState } from 'react'
import { Search, Pencil, Trash2, NotebookPen, CalendarClock } from 'lucide-react'
import { useApp } from '../contexts/AppContext'
import EvolutionFormModal from '../components/evolutions/EvolutionFormModal'
import { formatFullDate, getEffectiveStatus, parseISODate } from '../utils/date'
import type { Appointment, Evolution } from '../types'

export default function EvolutionsPage() {
  const { customers, activities, appointments, evolutions, deleteEvolution } = useApp()
  const [query, setQuery] = useState('')
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Evolution | null>(null)
  const [activeAppointmentId, setActiveAppointmentId] = useState<string | null>(null)
  const [activeCustomerId, setActiveCustomerId] = useState<string | null>(null)

  const filteredCustomers = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return customers
    return customers.filter((c) => c.name.toLowerCase().includes(q))
  }, [customers, query])

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId) ?? null

  const customerEvolutions = useMemo(
    () =>
      evolutions
        .filter((e) => e.customerId === selectedCustomerId)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [evolutions, selectedCustomerId]
  )

  const pendingEvolutions = useMemo(() => {
    return appointments
      .filter((a) => getEffectiveStatus(a) === 'concluido')
      .filter((a) => activities.find((act) => act.id === a.activityId)?.requiresEvolution)
      .filter((a) => !evolutions.some((e) => e.appointmentId === a.id))
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [appointments, activities, evolutions])

  function openCreate(appointment: Appointment) {
    setEditing(null)
    setActiveAppointmentId(appointment.id)
    setActiveCustomerId(appointment.customerId)
    setSelectedCustomerId(appointment.customerId)
    setModalOpen(true)
  }

  function openEdit(evolution: Evolution) {
    setEditing(evolution)
    setActiveAppointmentId(evolution.appointmentId)
    setActiveCustomerId(evolution.customerId)
    setModalOpen(true)
  }

  function handleDelete(evolution: Evolution) {
    if (window.confirm('Excluir este registro de evolução?')) {
      deleteEvolution(evolution.id)
    }
  }

  function activityLabelFor(appointmentId: string) {
    const appointment = appointments.find((a) => a.id === appointmentId)
    if (!appointment) return null
    const activity = activities.find((act) => act.id === appointment.activityId)
    return activity ? `${activity.name} · ${formatFullDate(parseISODate(appointment.date))}` : null
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Evolução dos Pacientes</h1>
        <p className="mt-1 text-sm text-slate-400">Registre e acompanhe a evolução clínica de cada paciente</p>
      </div>

      <div data-tour="evolution-pending" className="flex flex-col gap-2.5">
        <p className="text-sm font-semibold text-slate-600">Atendimentos aguardando evolução</p>
        {pendingEvolutions.length === 0 && (
          <p className="rounded-2xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-400">
            Nenhum atendimento pendente de evolução.
          </p>
        )}
        {pendingEvolutions.map((appointment) => {
          const customer = customers.find((c) => c.id === appointment.customerId)
          const activity = activities.find((a) => a.id === appointment.activityId)
          return (
            <div
              key={appointment.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3"
            >
              <span className="flex items-center gap-2 text-sm text-amber-700">
                <CalendarClock size={15} />
                {customer?.name ?? 'Paciente removido'} · {activity?.name ?? 'Atividade removida'} ·{' '}
                {formatFullDate(parseISODate(appointment.date))}
              </span>
              <button
                data-tour="register-evolution-button"
                onClick={() => openCreate(appointment)}
                className="rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
              >
                Registrar evolução
              </button>
            </div>
          )
        })}
      </div>

      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex w-full flex-col gap-3 lg:w-72 lg:shrink-0">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar paciente"
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-pink focus:ring-2 focus:ring-brand-pink/30"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            {filteredCustomers.length === 0 && (
              <p className="rounded-2xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-400">Nenhum paciente encontrado.</p>
            )}
            {filteredCustomers.map((customer) => (
              <button
                key={customer.id}
                onClick={() => setSelectedCustomerId(customer.id)}
                className={`flex flex-col items-start rounded-2xl border px-4 py-3 text-left transition-colors ${
                  selectedCustomerId === customer.id
                    ? 'border-brand-pink bg-brand-pink/10'
                    : 'border-slate-100 hover:bg-slate-50'
                }`}
              >
                <span className="truncate text-sm font-semibold text-slate-800">{customer.name}</span>
                <span className="text-xs text-slate-400">{customer.phone}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          {!selectedCustomer ? (
            <div className="flex h-full min-h-[240px] items-center justify-center rounded-2xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-400">
              Selecione um paciente para ver o histórico de evolução.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <h2 className="text-lg font-semibold text-slate-800">{selectedCustomer.name}</h2>
              {customerEvolutions.length === 0 && (
                <p className="rounded-2xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-400">
                  Nenhuma evolução registrada para este paciente.
                </p>
              )}
              {customerEvolutions.map((evolution) => {
                const label = activityLabelFor(evolution.appointmentId)
                return (
                  <div key={evolution.id} className="flex flex-col gap-2 rounded-2xl border border-slate-100 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <NotebookPen size={14} />
                        {formatFullDate(parseISODate(evolution.date))}
                        {label && <span className="font-normal text-slate-400">· {label}</span>}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          onClick={() => openEdit(evolution)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(evolution)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-slate-600">{evolution.notes}</p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {activeAppointmentId && activeCustomerId && (
        <EvolutionFormModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          customerId={activeCustomerId}
          appointmentId={activeAppointmentId}
          evolution={editing}
        />
      )}
    </div>
  )
}
