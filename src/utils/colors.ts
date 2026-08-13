export const CATEGORY_PALETTE = [
  { bg: 'bg-category-consulta-bg', text: 'text-category-consulta-text', dot: 'bg-category-consulta-dot' },
  { bg: 'bg-category-retorno-bg', text: 'text-category-retorno-text', dot: 'bg-category-retorno-dot' },
  { bg: 'bg-category-procedimento-bg', text: 'text-category-procedimento-text', dot: 'bg-category-procedimento-dot' },
  { bg: 'bg-category-avaliacao-bg', text: 'text-category-avaliacao-text', dot: 'bg-category-avaliacao-dot' },
  { bg: 'bg-category-lembrete-bg', text: 'text-category-lembrete-text', dot: 'bg-category-lembrete-dot' },
  { bg: 'bg-category-bloqueio-bg', text: 'text-category-bloqueio-text', dot: 'bg-category-bloqueio-dot' },
]

export function getActivityColor(activityId: string, activityIds: string[]) {
  const index = activityIds.indexOf(activityId)
  return CATEGORY_PALETTE[index % CATEGORY_PALETTE.length] ?? CATEGORY_PALETTE[0]
}
