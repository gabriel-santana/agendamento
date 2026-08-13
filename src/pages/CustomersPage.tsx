import { useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Phone, Mail } from 'lucide-react'
import { useApp } from '../contexts/AppContext'
import CustomerFormModal from '../components/customers/CustomerFormModal'
import type { Customer } from '../types'

export default function CustomersPage() {
  const { customers, deleteCustomer } = useApp()
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Customer | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return customers
    return customers.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q))
  }, [customers, query])

  function openCreate() {
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(customer: Customer) {
    setEditing(customer)
    setModalOpen(true)
  }

  function handleDelete(customer: Customer) {
    if (window.confirm(`Excluir paciente "${customer.name}"? Agendamentos vinculados também serão removidos.`)) {
      deleteCustomer(customer.id)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Pacientes</h1>
          <p className="mt-1 text-sm text-slate-400">Gerencie os pacientes cadastrados</p>
        </div>
        <button
          data-tour="new-customer-button"
          onClick={openCreate}
          className="flex items-center gap-2 rounded-xl bg-brand-pink px-4 py-2.5 text-sm font-semibold text-sidebar hover:opacity-90"
        >
          <Plus size={16} />
          Novo paciente
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nome ou telefone"
          className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-pink focus:ring-2 focus:ring-brand-pink/30"
        />
      </div>

      <div className="flex flex-col gap-2.5">
        {filtered.length === 0 && (
          <p className="rounded-2xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-400">
            Nenhum paciente encontrado.
          </p>
        )}
        {filtered.map((customer) => (
          <div
            key={customer.id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 px-4 py-3 sm:px-5 sm:py-4"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-800">{customer.name}</p>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Phone size={12} /> {customer.phone}
                </span>
                {customer.email && (
                  <span className="flex min-w-0 items-center gap-1">
                    <Mail size={12} className="shrink-0" /> <span className="truncate">{customer.email}</span>
                  </span>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                onClick={() => openEdit(customer)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <Pencil size={16} />
              </button>
              <button
                onClick={() => handleDelete(customer)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-500"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <CustomerFormModal open={modalOpen} onClose={() => setModalOpen(false)} customer={editing} />
    </div>
  )
}
