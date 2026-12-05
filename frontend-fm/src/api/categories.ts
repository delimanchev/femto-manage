import { request } from './activities'

export type OwnCategory = { id: string; name: string; dailyGoalMinutes: number }
export type OwnCategoryInput = { name: string; dailyGoalMinutes: number | null }

export const getOwnCategories = () => request<OwnCategory[]>('own-categories')
export const createOwnCategory = (input: OwnCategoryInput) => request<OwnCategory>('own-categories', input)
export const updateOwnCategory = (id: string, input: OwnCategoryInput) => request<OwnCategory>(`own-categories/${id}`, input, 'PUT')
export const deleteOwnCategory = (id: string) => request<void>(`own-categories/${id}`, undefined, 'DELETE')
