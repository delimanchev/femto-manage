import { useCallback, useEffect, useState } from 'react'
import { getDailyJournal } from '../../api/activities'
import { deleteOwnCategory, getOwnCategories, type OwnCategory } from '../../api/categories'

const today = () => new Date().toLocaleDateString('en-CA')

export function useOwnCategories() {
  const [categories, setCategories] = useState<OwnCategory[]>([])
  const [minutesToday, setMinutesToday] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [own, journal] = await Promise.all([getOwnCategories(), getDailyJournal(today())])
    return {
      own,
      minutes: Object.fromEntries(journal.totals.map(total => [total.categoryId, total.minutes])),
    }
  }, [])

  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { own, minutes } = await load()
      setCategories(own)
      setMinutesToday(minutes)
    } catch {
      setError('Kategorij ni bilo mogoče naložiti.')
    } finally {
      setLoading(false)
    }
  }, [load])

  useEffect(() => {
    let active = true
    load()
      .then(({ own, minutes }) => {
        if (!active) return
        setCategories(own)
        setMinutesToday(minutes)
      })
      .catch(() => { if (active) setError('Kategorij ni bilo mogoče naložiti.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [load])

  const remove = useCallback(async (id: string) => {
    await deleteOwnCategory(id)
    await reload()
  }, [reload])

  return { categories, minutesToday, loading, error, reload, remove }
}
