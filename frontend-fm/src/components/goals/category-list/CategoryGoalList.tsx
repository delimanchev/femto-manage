import type { OwnCategory } from '../../../api/categories'
import { goalProgress } from '../goalProgress'
import CategoryGoalItem from './CategoryGoalItem'

const COLORS = ['#356859', '#cb805a', '#8175b5']

type CategoryGoalListProps = {
  categories: OwnCategory[]
  minutesToday: Record<string, number>
  onEdit: (category: OwnCategory) => void
  onDelete: (category: OwnCategory) => void
}

export default function CategoryGoalList({ categories, minutesToday, onEdit, onDelete }: CategoryGoalListProps) {
  const progress = goalProgress(categories, minutesToday)
  return (
    <div className="list">
      {categories.map((category, index) => (
        <CategoryGoalItem
          key={category.id}
          progress={progress[index]}
          color={COLORS[index % COLORS.length]}
          onEdit={() => onEdit(category)}
          onDelete={() => onDelete(category)}
        />
      ))}
    </div>
  )
}
