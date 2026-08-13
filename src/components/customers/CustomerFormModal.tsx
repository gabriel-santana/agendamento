import { useEffect, useState } from 'react'
import Modal from '../shared/Modal'
import Field, { inputClass } from '../shared/Field'
import { useApp } from '../../contexts/AppContext'
import type { Customer } from '../../types'

interface CustomerFormModalProps {
  open: boolean
  onClose: () => void
  customer: Customer | null
}

const EMPTY_FORM = { name: '', phone: '', email: '', birthDate: '', notes: '' }

export default function CustomerFormModal({ open, onClose, customer }: CustomerFormModalProps) {
  const { addCustomer, updateCustomer } = useApp()
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setForm(
        customer
          ? {
              name: customer.name,
              phone: customer.phone,
              email: customer.email ?? '',
              birthDate: customer.birthDate ?? '',
              notes: customer.notes ?? '',
            }
          : EMPTY_FORM
      )
      setError('')
    }
  }, [open, customer])

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!form.name.trim() || !form.phone.trim()) {
      setError('Nome e telefone são obrigatórios.')
      return
    }
    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || undefined,
      birthDate: form.birthDate || undefined,
      notes: form.notes.trim() || undefined,
    }
    if (customer) {
      updateCustomer(customer.id, payload)
    } else {
      addCustomer(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={customer ? 'Editar paciente' : 'Novo paciente'}
      footer={
        <>
          <button onClick={onClose} className="rounded-xl px-4 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100">
            Cancelar
          </button>
          <button
            form="customer-form"
            type="submit"
            className="rounded-xl bg-brand-pink px-4 py-2 text-sm font-semibold text-sidebar hover:opacity-90"
          >
            Salvar
          </button>
        </>
      }
    >
      <form id="customer-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Nome" error={error && !form.name.trim() ? error : undefined}>
          <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label="Telefone" error={error && !form.phone.trim() ? error : undefined}>
          <input className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="(11) 90000-0000" />
        </Field>
        <Field label="E-mail">
          <input type="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Data de nascimento">
          <input type="date" className={inputClass} value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
        </Field>
        <Field label="Observações">
          <textarea
            className={inputClass}
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </Field>
      </form>
    </Modal>
  )
}
