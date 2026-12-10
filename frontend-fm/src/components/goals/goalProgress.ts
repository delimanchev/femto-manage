import type { OwnCategory } from '../../api/categories'

export type GoalProgress = {
  id: string
  name: string
  goalMinutes: number
  minutes: number
  percent: number
}

export function goalProgress(categories: OwnCategory[], minutesToday: Record<string, number>): GoalProgress[] {
  return categories.map(category => {
    const minutes = minutesToday[category.id] ?? 0
    return {
      id: category.id,
      name: category.name,
      goalMinutes: category.dailyGoalMinutes,
      minutes,
      percent: Math.round(minutes / category.dailyGoalMinutes * 100),
    }
  })
}

// Each category counts at most 100 %, so one exceeded goal does not hide the others falling behind.
export function averagePercent(items: GoalProgress[]): number {
  if (items.length === 0) return 0
  return Math.round(items.reduce((sum, item) => sum + Math.min(item.percent, 100), 0) / items.length)
}
