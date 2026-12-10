import type { OwnCategory } from '../../../api/categories'
import CategoryGoalItem from './CategoryGoalItem'

const COLORS = ['#356859', '#cb805a', '#8175b5']

type CategoryGoalListProps = {
  categories: OwnCategory[]
  minutesToday: Record<string, number>
  onEdit: (category: OwnCategory) => void
  onDelete: (category: OwnCategory) => void
}

export default function CategoryGoalList({ categories, minutesToday, onEdit, onDelete }: CategoryGoalListProps) {
  return (
    <div className="list">
      {categories.map((category, index) => (
        <CategoryGoalItem
          key={category.id}
          category={category}
          minutesToday={minutesToday[category.id] ?? 0}
          color={COLORS[index % COLORS.length]}
          onEdit={() => onEdit(category)}
          onDelete={() => onDelete(category)}
        />
      ))}
    </div>
  )
}
