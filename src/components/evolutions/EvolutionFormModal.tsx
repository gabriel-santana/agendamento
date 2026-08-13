import { useEffect, useState } from 'react'
import Modal from '../shared/Modal'
import Field, { inputClass } from '../shared/Field'
import { useApp } from '../../contexts/AppContext'
import { formatFullDate, parseISODate, toISODate } from '../../utils/date'
import type { Evolution } from '../../types'

interface EvolutionFormModalProps {
  open: boolean
  onClose: () => void
  customerId: string
  appointmentId: string
  evolution: Evolution | null
}

export default function EvolutionFormModal({ open, onClose, customerId, appointmentId, evolution }: EvolutionFormModalProps) {
  const { addEvolution, updateEvolution, appointments, activities, customers } = useApp()
  const [form, setForm] = useState({ date: toISODate(new Date()), notes: '' })
  const [error, setError] = useState('')

  const appointment = appointments.find((a) => a.id === appointmentId)
  const activity = appointment ? activities.find((a) => a.id === appointment.activityId) : undefined
  const customer = customers.find((c) => c.id === customerId)

  useEffect(() => {
    if (open) {
      setForm(
        evolution
          ? { date: evolution.date, notes: evolution.notes }
          : { date: appointment?.date ?? toISODate(new Date()), notes: '' }
      )
      setError('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, evolution, appointmentId])

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!form.notes.trim()) {
      setError('Descreva a evolução do paciente.')
      return
    }
    const payload = {
      customerId,
      appointmentId,
      date: form.date,
      notes: form.notes.trim(),
    }
    if (evolution) {
      updateEvolution(evolution.id, payload)
    } else {
      addEvolution(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={evolution ? 'Editar evolução' : 'Nova evolução'}
      footer={
        <>
          <button onClick={onClose} className="rounded-xl px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100">
            Cancelar
          </button>
          <button
            form="evolution-form"
            type="submit"
            className="rounded-xl bg-brand-pink px-4 py-2 text-sm font-semibold text-sidebar hover:opacity-90"
          >
            Salvar
          </button>
        </>
      }
    >
      <form id="evolution-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600">
          <p className="font-semibold text-slate-700">{customer?.name ?? 'Paciente removido'}</p>
          <p className="text-xs text-slate-400">
            {activity?.name ?? 'Atividade removida'}
            {appointment && ` · Atendimento em ${formatFullDate(parseISODate(appointment.date))}`}
          </p>
        </div>
        <Field label="Data da evolução">
          <input
            type="date"
            className={inputClass}
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
        </Field>
        <Field label="Evolução do paciente" error={error || undefined}>
          <textarea
            rows={5}
            className={inputClass}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Descreva a evolução do atendimento..."
          />
        </Field>
      </form>
    </Modal>
  )
}
