import type { OwnCategory } from '../../../api/categories'
import { goalPercent } from '../goalProgress'

type CategoryGoalItemProps = {
  category: OwnCategory
  minutesToday: number
  color: string
  onEdit: () => void
  onDelete: () => void
}

export default function CategoryGoalItem({ category, minutesToday, color, onEdit, onDelete }: CategoryGoalItemProps) {
  const percent = goalPercent(minutesToday, category.dailyGoalMinutes)
  return (
    <article className="panel goal" aria-label={category.name}>
      <span className="cat">✳</span>
      <b>{category.name}<small>{category.dailyGoalMinutes} min dnevno</small></b>
      <div className="progress">
        {minutesToday} / {category.dailyGoalMinutes} min
        <i><i style={{ width: `${Math.min(percent, 100)}%`, background: color }} /></i>
      </div>
      <b>{percent}%</b>
      <div className="row goal-actions">
        <button className="outline" aria-label={`Uredi ${category.name}`} onClick={onEdit}>Uredi</button>
        <button className="danger" aria-label={`Izbriši ${category.name}`} onClick={onDelete}>Izbriši</button>
      </div>
    </article>
  )
}
