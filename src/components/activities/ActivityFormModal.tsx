import { useEffect, useState } from 'react'
import Modal from '../shared/Modal'
import Field, { inputClass } from '../shared/Field'
import { useApp } from '../../contexts/AppContext'
import type { Activity } from '../../types'

interface ActivityFormModalProps {
  open: boolean
  onClose: () => void
  activity: Activity | null
}

const EMPTY_FORM = { name: '', durationMinutes: '30', price: '0', requiresEvolution: false }

export default function ActivityFormModal({ open, onClose, activity }: ActivityFormModalProps) {
  const { addActivity, updateActivity } = useApp()
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setForm(
        activity
          ? {
              name: activity.name,
              durationMinutes: String(activity.durationMinutes),
              price: String(activity.price),
              requiresEvolution: activity.requiresEvolution,
            }
          : EMPTY_FORM
      )
      setError('')
    }
  }, [open, activity])

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const durationMinutes = Number(form.durationMinutes)
    const price = Number(form.price)
    if (!form.name.trim() || !durationMinutes || durationMinutes <= 0) {
      setError('Informe um nome e uma duração válida (em minutos).')
      return
    }
    const payload = {
      name: form.name.trim(),
      durationMinutes,
      price: Number.isFinite(price) ? price : 0,
      requiresEvolution: form.requiresEvolution,
    }
    if (activity) {
      updateActivity(activity.id, payload)
    } else {
      addActivity(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={activity ? 'Editar atividade' : 'Nova atividade'}
      footer={
        <>
          <button onClick={onClose} className="rounded-xl px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100">
            Cancelar
          </button>
          <button
            form="activity-form"
            type="submit"
            className="rounded-xl bg-brand-pink px-4 py-2 text-sm font-semibold text-sidebar hover:opacity-90"
          >
            Salvar
          </button>
        </>
      }
    >
      <form id="activity-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Nome da atividade" error={error || undefined}>
          <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Consulta" />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Duração (min)">
            <input
              type="number"
              min={5}
              step={5}
              className={inputClass}
              value={form.durationMinutes}
              onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
            />
          </Field>
          <Field label="Valor (R$)">
            <input
              type="number"
              min={0}
              step={0.01}
              className={inputClass}
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </Field>
        </div>
        <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-3">
          <input
            type="checkbox"
            checked={form.requiresEvolution}
            onChange={(e) => setForm({ ...form, requiresEvolution: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-brand-pink focus:ring-brand-pink/30"
          />
          <span className="text-sm font-medium text-slate-600">Exige evolução do paciente</span>
        </label>
      </form>
    </Modal>
  )
}
