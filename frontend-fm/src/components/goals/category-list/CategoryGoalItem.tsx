import type { GoalProgress } from '../goalProgress'

type CategoryGoalItemProps = {
  progress: GoalProgress
  color: string
  onEdit: () => void
  onDelete: () => void
}

export default function CategoryGoalItem({ progress, color, onEdit, onDelete }: CategoryGoalItemProps) {
  return (
    <article className="panel goal" aria-label={progress.name}>
      <span className="cat">✳</span>
      <b>{progress.name}<small>{progress.goalMinutes} min dnevno</small></b>
      <div className="progress">
        {progress.minutes} / {progress.goalMinutes} min
        <i><i style={{ width: `${Math.min(progress.percent, 100)}%`, background: color }} /></i>
      </div>
      <b>{progress.percent}%</b>
      <div className="row goal-actions">
        <button className="outline" aria-label={`Uredi ${progress.name}`} onClick={onEdit}>Uredi</button>
        <button className="danger" aria-label={`Izbriši ${progress.name}`} onClick={onDelete}>Izbriši</button>
      </div>
    </article>
  )
}
