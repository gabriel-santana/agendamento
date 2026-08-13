import { useState } from 'react'
import { Check } from 'lucide-react'
import { useApp } from '../../contexts/AppContext'
import Field, { inputClass } from '../shared/Field'

const DAY_OPTIONS: { index: number; label: string }[] = [
  { index: 1, label: 'Seg' },
  { index: 2, label: 'Ter' },
  { index: 3, label: 'Qua' },
  { index: 4, label: 'Qui' },
  { index: 5, label: 'Sex' },
  { index: 6, label: 'Sáb' },
  { index: 0, label: 'Dom' },
]

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp()

  const [businessName, setBusinessName] = useState('')
  const [workingDays, setWorkingDays] = useState<number[]>([1, 2, 3, 4, 5])
  const [startTime, setStartTime] = useState('08:00')
  const [endTime, setEndTime] = useState('19:00')

  function toggleDay(index: number) {
    setWorkingDays((prev) =>
      prev.includes(index) ? prev.filter((d) => d !== index) : [...prev, index].sort()
    )
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    completeOnboarding({ businessName: businessName.trim() || 'Meu Negócio', workingDays, startTime, endTime })
  }

  return (
    <div className="flex h-dvh w-full items-center justify-center overflow-y-auto bg-app-bg p-4 py-8 sm:p-6">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-xl flex-col gap-6 rounded-3xl bg-white p-5 shadow-xl sm:p-8"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Bem-vindo(a)! 👋</h1>
          <p className="mt-1 text-sm text-slate-500">
            Vamos configurar sua agenda de pacientes em menos de um minuto.
          </p>
        </div>

        <Field label="Nome do seu negócio">
          <input
            className={inputClass}
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Ex: Clínica Bem Estar"
          />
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
            <input
              type="time"
              className={inputClass}
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </Field>
          <Field label="Fim do expediente">
            <input
              type="time"
              className={inputClass}
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </Field>
        </div>

        <button
          type="submit"
          className="mt-2 rounded-xl bg-brand-pink py-3 text-sm font-semibold text-sidebar hover:opacity-90"
        >
          Começar a usar
        </button>
      </form>
    </div>
  )
}
