import { CalendarClock, Users, Briefcase, NotebookPen, Settings, LogOut, Sparkles } from 'lucide-react'
import type { Page } from '../../App'

interface SidebarProps {
  page: Page
  onNavigate: (page: Page) => void
}

const NAV_ITEMS: { key: Page; icon: typeof CalendarClock; label: string }[] = [
  { key: 'agenda', icon: CalendarClock, label: 'Agenda' },
  { key: 'customers', icon: Users, label: 'Pacientes' },
  { key: 'activities', icon: Briefcase, label: 'Atividades' },
  { key: 'evolutions', icon: NotebookPen, label: 'Evolução' },
  { key: 'settings', icon: Settings, label: 'Configurações' },
]

export default function Sidebar({ page, onNavigate }: SidebarProps) {

  function handleLogout() {
    if (window.confirm('Sair e limpar todos os dados salvos localmente neste navegador?')) {
      window.localStorage.clear()
      window.location.reload()
    }
  }

  return (
    <>
      <aside className="hidden w-24 shrink-0 flex-col items-center justify-between bg-sidebar py-7 md:flex">
        <div className="flex flex-col items-center gap-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-pink text-sidebar">
            <Sparkles size={22} strokeWidth={2.25} />
          </div>

          <nav data-tour="sidebar-nav" className="flex flex-col items-center gap-2 rounded-[2rem] bg-sidebar-capsule px-2.5 py-4">
            {NAV_ITEMS.map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                title={label}
                onClick={() => onNavigate(key)}
                className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-colors ${
                  page === key ? 'bg-brand-pink text-sidebar' : 'text-slate-400 hover:bg-sidebar-hover hover:text-white'
                }`}
              >
                <Icon size={19} strokeWidth={2} />
              </button>
            ))}
          </nav>
        </div>

        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 overflow-hidden rounded-full ring-2 ring-brand-pink/60">
            <img src="https://i.pravatar.cc/80?img=12" alt="Usuário logado" className="h-full w-full object-cover" />
          </div>
          <button
            title="Sair"
            onClick={handleLogout}
            className="flex h-11 w-11 items-center justify-center rounded-2xl text-slate-400 hover:bg-sidebar-hover hover:text-white"
          >
            <LogOut size={19} strokeWidth={2} />
          </button>
        </div>
      </aside>

      <nav
        data-tour="sidebar-nav"
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around bg-sidebar px-2 pb-[env(safe-area-inset-bottom)] pt-1.5 md:hidden"
      >
        {NAV_ITEMS.map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => onNavigate(key)}
            className="flex flex-1 flex-col items-center gap-1 py-1.5"
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                page === key ? 'bg-brand-pink text-sidebar' : 'text-slate-400'
              }`}
            >
              <Icon size={18} strokeWidth={2} />
            </span>
            <span className={`max-w-full truncate text-[10px] font-medium ${page === key ? 'text-white' : 'text-slate-500'}`}>
              {label}
            </span>
          </button>
        ))}
        <button onClick={handleLogout} className="flex flex-1 flex-col items-center gap-1 py-1.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400">
            <LogOut size={18} strokeWidth={2} />
          </span>
          <span className="text-[10px] font-medium text-slate-500">Sair</span>
        </button>
      </nav>
    </>
  )
}
