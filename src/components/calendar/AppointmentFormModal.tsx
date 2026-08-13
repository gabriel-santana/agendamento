import { useEffect, useState } from 'react'
import { Trash2, TriangleAlert } from 'lucide-react'
import Modal from '../shared/Modal'
import Field, { inputClass } from '../shared/Field'
import { useApp } from '../../contexts/AppContext'
import type { Appointment, AppointmentStatus } from '../../types'
import { getBusinessHoursWarning, getEffectiveStatus } from '../../utils/date'

const MANUAL_STATUSES: AppointmentStatus[] = ['agendado', 'cancelado']

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  agendado: 'Agendado',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
}

interface AppointmentFormModalProps {
  open: boolean
  onClose: () => void
  appointment: Appointment | null
  initialDate: string
  initialTime: string
}

export default function AppointmentFormModal({
  open,
  onClose,
  appointment,
  initialDate,
  initialTime,
}: AppointmentFormModalProps) {
  const { customers, activities, profile, addAppointment, updateAppointment, deleteAppointment } = useApp()

  const [customerId, setCustomerId] = useState('')
  const [activityId, setActivityId] = useState('')
  const [date, setDate] = useState(initialDate)
  const [startTime, setStartTime] = useState(initialTime)
  const [status, setStatus] = useState<AppointmentStatus>('agendado')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    if (appointment) {
      setCustomerId(appointment.customerId)
      setActivityId(appointment.activityId)
      setDate(appointment.date)
      setStartTime(appointment.startTime)
      setStatus(appointment.status === 'concluido' ? 'agendado' : appointment.status)
    } else {
      setCustomerId('')
      setActivityId(activities[0]?.id ?? '')
      setDate(initialDate)
      setStartTime(initialTime)
      setStatus('agendado')
    }
    setError('')
  }, [open, appointment, initialDate, initialTime, activities])

  const selectedActivity = activities.find((a) => a.id === activityId)
  const durationMinutes = selectedActivity?.durationMinutes ?? 30
  const businessHoursWarning =
    date && startTime ? getBusinessHoursWarning(date, startTime, durationMinutes, profile.businessHours) : null
  const effectiveStatus =
    date && startTime ? getEffectiveStatus({ date, startTime, durationMinutes, status }) : status

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!customerId || !activityId || !date || !startTime) {
      setError('Preencha todos os campos.')
      return
    }
    if (businessHoursWarning && !window.confirm(businessHoursWarning)) {
      return
    }
    const payload = {
      customerId,
      activityId,
      date,
      startTime,
      durationMinutes,
    }
    const result = appointment ? updateAppointment(appointment.id, { ...payload, status }) : addAppointment(payload)
    if (!result.ok) {
      setError(result.error ?? 'Não foi possível salvar o agendamento.')
      return
    }
    onClose()
  }

  function handleDelete() {
    if (!appointment) return
    if (window.confirm('Excluir este agendamento?')) {
      deleteAppointment(appointment.id)
      onClose()
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={appointment ? 'Editar agendamento' : 'Novo agendamento'}
      footer={
        <>
          {appointment && (
            <button
              onClick={handleDelete}
              className="mr-auto flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-500 hover:bg-rose-50"
            >
              <Trash2 size={15} />
              Excluir
            </button>
          )}
          <button onClick={onClose} className="rounded-xl px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100">
            Cancelar
          </button>
          <button
            form="appointment-form"
            type="submit"
            className="rounded-xl bg-brand-pink px-4 py-2 text-sm font-semibold text-sidebar hover:opacity-90"
          >
            Salvar
          </button>
        </>
      }
    >
      <form id="appointment-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Paciente">
          <select className={inputClass} value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            <option value="" disabled>
              Selecione o paciente
            </option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Atividade">
          <select className={inputClass} value={activityId} onChange={(e) => setActivityId(e.target.value)}>
            <option value="" disabled>
              Selecione a atividade
            </option>
            {activities.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} · {a.durationMinutes}min
              </option>
            ))}
          </select>
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Data">
            <input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Hora">
            <input type="time" className={inputClass} value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          </Field>
        </div>

        {selectedActivity && (
          <p className="text-xs text-slate-400">
            Duração preenchida automaticamente: {selectedActivity.durationMinutes} min
          </p>
        )}

        {appointment && (
          <Field label="Status">
            <div className="flex gap-2">
              {MANUAL_STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium ${
                    status === s
                      ? 'border-brand-pink bg-brand-pink/10 text-brand-pink'
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>
            {effectiveStatus === 'concluido' && (
              <p className="mt-2 text-xs text-slate-400">
                Este atendimento já passou e foi concluído automaticamente.
                {selectedActivity?.requiresEvolution && ' Vai aparecer pendente na aba Evolução.'}
              </p>
            )}
          </Field>
        )}

        {businessHoursWarning && (
          <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700">
            <TriangleAlert size={14} className="mt-0.5 shrink-0" />
            {businessHoursWarning}
          </p>
        )}

        {error && <p className="text-sm font-medium text-rose-500">{error}</p>}
      </form>
    </Modal>
  )
}
