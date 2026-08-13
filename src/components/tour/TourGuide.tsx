import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { X } from 'lucide-react'
import { useApp } from '../../contexts/AppContext'
import type { Page } from '../../App'

interface TourGuideProps {
  page: Page
  onNavigate: (page: Page) => void
}

interface TourStep {
  id: string
  page?: Page
  target?: string
  title: string
  body: string
  waitFor?: 'customers' | 'activities' | 'appointments' | 'evolutions'
}

const CARD_WIDTH = 320

const STEPS: TourStep[] = [
  {
    id: 'welcome',
    title: 'Bem-vindo(a) à sua agenda! 👋',
    body: 'Vamos fazer um tour rápido pelo sistema: cadastrar um paciente, uma atividade, criar um agendamento e registrar uma evolução.',
  },
  {
    id: 'sections',
    page: 'agenda',
    target: 'sidebar-nav',
    title: 'Menu principal',
    body: 'Por aqui você navega entre Agenda (marcar horários), Pacientes, Atividades (os serviços que você oferece), Evolução (histórico clínico) e Configurações.',
  },
  {
    id: 'customers',
    page: 'customers',
    target: 'new-customer-button',
    title: 'Cadastre um paciente',
    body: 'Clique em "Novo paciente" e preencha os dados. Assim que salvar, seguimos para o próximo passo automaticamente.',
    waitFor: 'customers',
  },
  {
    id: 'activities',
    page: 'activities',
    target: 'new-activity-button',
    title: 'Cadastre uma atividade',
    body: 'Atividades são os serviços que você presta. Clique em "Nova atividade" e cadastre uma marcando a opção "Exige evolução do paciente" — assim dá pra ver como a evolução funciona nos próximos passos.',
    waitFor: 'activities',
  },
  {
    id: 'appointment',
    page: 'agenda',
    target: 'new-appointment-button',
    title: 'Crie um agendamento',
    body: 'Clique em "Novo agendamento" e marque um horário usando o paciente e a atividade que você acabou de cadastrar. Escolha um horário de hoje que já passou — assim ele já entra concluído e dá pra testar a evolução no próximo passo.',
    waitFor: 'appointments',
  },
  {
    id: 'evolution',
    page: 'evolutions',
    target: 'evolution-pending',
    title: 'Evolução dos pacientes',
    body: 'Quando o horário de um atendimento passa, ele fica concluído automaticamente. Se a atividade exigir evolução, ele aparece aqui nesta fila, com um botão para registrar a evolução do paciente.',
  },
  {
    id: 'register-evolution',
    page: 'evolutions',
    target: 'register-evolution-button',
    title: 'Registre a evolução',
    body: 'Clique em "Registrar evolução" no atendimento pendente, escreva a evolução do paciente e salve.',
    waitFor: 'evolutions',
  },
  {
    id: 'done',
    title: 'Tudo pronto! 🎉',
    body: 'Você já sabe cadastrar pacientes, atividades, criar agendamentos e registrar evoluções. Pode rever este tour quando quiser em Configurações.',
  },
]

function findVisibleTarget(selector: string): HTMLElement | null {
  const elements = document.querySelectorAll<HTMLElement>(`[data-tour="${selector}"]`)
  for (const el of elements) {
    const rect = el.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) return el
  }
  return null
}

function computeCardStyle(rect: DOMRect | null): CSSProperties {
  if (!rect) {
    return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }
  }
  const margin = 12
  const spaceBelow = window.innerHeight - rect.bottom
  const placeBelow = spaceBelow > 260 || spaceBelow > rect.top
  const left = Math.min(Math.max(margin, rect.left), window.innerWidth - CARD_WIDTH - margin)
  if (placeBelow) {
    return { top: rect.bottom + margin, left }
  }
  return { top: Math.max(margin, rect.top - margin), left, transform: 'translateY(-100%)' }
}

export default function TourGuide({ page, onNavigate }: TourGuideProps) {
  const { customers, activities, appointments, evolutions, completeTour } = useApp()
  const [stepIndex, setStepIndex] = useState(0)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const baselineRef = useRef(0)

  const step = STEPS[stepIndex]
  const isLast = stepIndex === STEPS.length - 1

  const counts = {
    customers: customers.length,
    activities: activities.length,
    appointments: appointments.length,
    evolutions: evolutions.length,
  }

  useEffect(() => {
    if (step.page && step.page !== page) {
      onNavigate(step.page)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex])

  useEffect(() => {
    if (step.waitFor) baselineRef.current = counts[step.waitFor]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex])

  useEffect(() => {
    if (!step.waitFor) return
    if (counts[step.waitFor] > baselineRef.current) {
      setStepIndex((i) => Math.min(i + 1, STEPS.length - 1))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [counts.customers, counts.activities, counts.appointments, counts.evolutions, step.waitFor])

  useEffect(() => {
    if (!step.target) {
      setRect(null)
      return
    }
    let frame: number
    function update() {
      const el = step.target ? findVisibleTarget(step.target) : null
      setRect(el ? el.getBoundingClientRect() : null)
      frame = requestAnimationFrame(update)
    }
    update()
    return () => cancelAnimationFrame(frame)
  }, [stepIndex, page, step.target])

  function goNext() {
    setStepIndex((i) => Math.min(i + 1, STEPS.length - 1))
  }

  const pad = 8
  const spotlightRect = rect
    ? { top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }
    : null

  return (
    <div className="fixed inset-0 z-30 pointer-events-none">
      {!spotlightRect ? (
        <div className="pointer-events-auto fixed inset-0 bg-slate-900/60" />
      ) : (
        <>
          <div
            className="pointer-events-auto absolute bg-slate-900/60"
            style={{ top: 0, left: 0, width: '100vw', height: Math.max(0, spotlightRect.top) }}
          />
          <div
            className="pointer-events-auto absolute bg-slate-900/60"
            style={{
              top: spotlightRect.top + spotlightRect.height,
              left: 0,
              width: '100vw',
              height: Math.max(0, window.innerHeight - (spotlightRect.top + spotlightRect.height)),
            }}
          />
          <div
            className="pointer-events-auto absolute bg-slate-900/60"
            style={{ top: spotlightRect.top, left: 0, width: Math.max(0, spotlightRect.left), height: spotlightRect.height }}
          />
          <div
            className="pointer-events-auto absolute bg-slate-900/60"
            style={{
              top: spotlightRect.top,
              left: spotlightRect.left + spotlightRect.width,
              width: Math.max(0, window.innerWidth - (spotlightRect.left + spotlightRect.width)),
              height: spotlightRect.height,
            }}
          />
          <div
            className="pointer-events-none absolute rounded-2xl ring-2 ring-brand-pink"
            style={{ top: spotlightRect.top, left: spotlightRect.left, width: spotlightRect.width, height: spotlightRect.height }}
          />
        </>
      )}

      <div
        className="pointer-events-auto fixed z-40 flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-2xl"
        style={{ width: CARD_WIDTH, maxWidth: '90vw', ...computeCardStyle(rect) }}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-pink">
            Passo {stepIndex + 1} de {STEPS.length}
          </p>
          <button onClick={completeTour} className="text-slate-400 hover:text-slate-600">
            <X size={16} />
          </button>
        </div>
        <h3 className="text-base font-bold text-slate-800">{step.title}</h3>
        <p className="text-sm text-slate-600">{step.body}</p>

        <div className="mt-1 flex items-center justify-between gap-2">
          <button onClick={completeTour} className="text-xs font-medium text-slate-400 hover:text-slate-600">
            Pular tour
          </button>
          {isLast ? (
            <button
              onClick={completeTour}
              className="rounded-xl bg-brand-pink px-4 py-2 text-sm font-semibold text-sidebar hover:opacity-90"
            >
              Concluir
            </button>
          ) : (
            <button
              onClick={goNext}
              className="rounded-xl bg-brand-pink px-4 py-2 text-sm font-semibold text-sidebar hover:opacity-90"
            >
              {step.waitFor ? 'Pular etapa' : 'Próximo'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
