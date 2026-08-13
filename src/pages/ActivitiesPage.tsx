import { useState } from 'react'
import { Plus, Pencil, Trash2, Clock, NotebookPen } from 'lucide-react'
import { useApp } from '../contexts/AppContext'
import ActivityFormModal from '../components/activities/ActivityFormModal'
import type { Activity } from '../types'

const formatPrice = (price: number) =>
  price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export default function ActivitiesPage() {
  const { activities, deleteActivity } = useApp()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Activity | null>(null)

  function openCreate() {
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(activity: Activity) {
    setEditing(activity)
    setModalOpen(true)
  }

  function handleDelete(activity: Activity) {
    if (window.confirm(`Excluir a atividade "${activity.name}"? Agendamentos vinculados também serão removidos.`)) {
      deleteActivity(activity.id)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Atividades / Serviços</h1>
          <p className="mt-1 text-sm text-slate-400">Cadastre os serviços que você oferece</p>
        </div>
        <button
          data-tour="new-activity-button"
          onClick={openCreate}
          className="flex items-center gap-2 rounded-xl bg-brand-pink px-4 py-2.5 text-sm font-semibold text-sidebar hover:opacity-90"
        >
          <Plus size={16} />
          Nova atividade
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {activities.length === 0 && (
          <p className="col-span-full rounded-2xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-400">
            Nenhuma atividade cadastrada.
          </p>
        )}
        {activities.map((activity) => (
          <div key={activity.id} className="flex flex-col gap-3 rounded-2xl border border-slate-100 p-5">
            <div className="flex items-start justify-between">
              <p className="font-semibold text-slate-800">{activity.name}</p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEdit(activity)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => handleDelete(activity)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <Clock size={14} />
                {activity.durationMinutes} min
              </span>
              <span className="font-semibold text-slate-700">{formatPrice(activity.price)}</span>
            </div>
            {activity.requiresEvolution && (
              <span className="flex w-fit items-center gap-1.5 rounded-full bg-brand-pink/10 px-2.5 py-1 text-xs font-medium text-brand-pink">
                <NotebookPen size={12} />
                Exige evolução
              </span>
            )}
          </div>
        ))}
      </div>

      <ActivityFormModal open={modalOpen} onClose={() => setModalOpen(false)} activity={editing} />
    </div>
  )
}
