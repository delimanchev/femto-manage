export const goalPercent = (minutes: number, goalMinutes: number) => Math.round(minutes / goalMinutes * 100)

// Each goal counts for at most 100 %, so an exceeded goal cannot hide a neglected one.
export const averagePercent = (percents: number[]) =>
  percents.length === 0 ? 0 : Math.round(percents.reduce((sum, percent) => sum + Math.min(percent, 100), 0) / percents.length)
