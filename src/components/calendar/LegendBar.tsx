import { useApp } from '../../contexts/AppContext'
import { getActivityColor } from '../../utils/colors'

export default function LegendBar() {
  const { activities } = useApp()
  const activityIds = activities.map((a) => a.id)

  if (activities.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-full bg-slate-50 px-6 py-3">
      {activities.map((activity) => {
        const color = getActivityColor(activity.id, activityIds)
        return (
          <span key={activity.id} className="flex items-center gap-2 text-sm text-slate-600">
            <span className={`h-2.5 w-2.5 rounded-full ${color.dot}`} />
            {activity.name}
          </span>
        )
      })}
    </div>
  )
}
