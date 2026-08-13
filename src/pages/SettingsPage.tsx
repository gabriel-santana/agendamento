import { useState } from 'react'
import { Check } from 'lucide-react'
import { useApp } from '../contexts/AppContext'
import Field, { inputClass } from '../components/shared/Field'

const DAY_OPTIONS: { index: number; label: string }[] = [
  { index: 1, label: 'Seg' },
  { index: 2, label: 'Ter' },
  { index: 3, label: 'Qua' },
  { index: 4, label: 'Qui' },
  { index: 5, label: 'Sex' },
  { index: 6, label: 'Sáb' },
  { index: 0, label: 'Dom' },
]

export default function SettingsPage() {
  const { profile, completeOnboarding, restartTour } = useApp()

  const [businessName, setBusinessName] = useState(profile.businessName)
  const [workingDays, setWorkingDays] = useState<number[]>(profile.businessHours.workingDays)
  const [startTime, setStartTime] = useState(profile.businessHours.startTime)
  const [endTime, setEndTime] = useState(profile.businessHours.endTime)
  const [saved, setSaved] = useState(false)

  function toggleDay(index: number) {
    setWorkingDays((prev) => (prev.includes(index) ? prev.filter((d) => d !== index) : [...prev, index].sort()))
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    completeOnboarding({ businessName: businessName.trim() || 'Meu Negócio', workingDays, startTime, endTime })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Configurações</h1>
        <p className="mt-1 text-sm text-slate-400">Ajuste o nome e o expediente do seu negócio</p>
      </div>

      <form onSubmit={handleSubmit} className="flex max-w-xl flex-col gap-5 rounded-2xl border border-slate-100 p-6">
        <Field label="Nome do negócio">
          <input className={inputClass} value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
        </Field>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-600">Dias de atendimento</span>
          <div className="flex flex-wrap gap-2">
            {DAY_OPTIONS.map(({ index, label }) => {
              const active = workingDays.includes(index)
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => toggleDay(index)}
                  className={`flex h-10 w-14 items-center justify-center gap-1 rounded-xl text-sm font-medium transition-colors ${
                    active ? 'bg-sidebar text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {active && <Check size={13} />}
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Início do expediente">
            <input type="time" className={inputClass} value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          </Field>
          <Field label="Fim do expediente">
            <input type="time" className={inputClass} value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          </Field>
        </div>

        <button type="submit" className="self-start rounded-xl bg-brand-pink px-5 py-2.5 text-sm font-semibold text-sidebar hover:opacity-90">
          {saved ? 'Salvo!' : 'Salvar alterações'}
        </button>
      </form>

      <div className="flex max-w-xl items-center justify-between gap-4 rounded-2xl border border-slate-100 p-6">
        <div>
          <p className="text-sm font-semibold text-slate-700">Tour guiado</p>
          <p className="mt-0.5 text-xs text-slate-400">Reveja a explicação sobre pacientes, atividades, agendamentos e evolução.</p>
        </div>
        <button
          onClick={restartTour}
          className="shrink-0 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Rever tour
        </button>
      </div>
    </div>
  )
}
