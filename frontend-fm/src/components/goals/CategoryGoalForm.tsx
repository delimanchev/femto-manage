import { useState } from 'react'
import { JournalError } from '../../api/activities'
import { createOwnCategory, updateOwnCategory, type OwnCategory } from '../../api/categories'

type CategoryGoalFormProps = {
  category?: OwnCategory
  onSaved: () => void
  onCancel: () => void
}

export default function CategoryGoalForm({ category, onSaved, onCancel }: CategoryGoalFormProps) {
  const [name, setName] = useState(category?.name ?? '')
  const [goal, setGoal] = useState(category?.dailyGoalMinutes.toString() ?? '60')
  const [fields, setFields] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const validate = () => {
    const invalid: Record<string, string> = {}
    if (!name.trim()) invalid.name = 'Ime je obvezno.'
    else if (name.trim().length > 100) invalid.name = 'Ime ima največ 100 znakov.'
    const minutes = Number(goal)
    if (!goal.trim() || !Number.isInteger(minutes) || minutes < 1 || minutes > 1440)
      invalid.dailyGoalMinutes = 'Dnevni cilj mora biti celo število med 1 in 1440 minut.'
    return invalid
  }

  const save = async () => {
    const invalid = validate()
    setFields(invalid)
    if (Object.keys(invalid).length) return
    setBusy(true)
    setError('')
    try {
      const input = { name: name.trim(), dailyGoalMinutes: Number(goal) }
      if (category) await updateOwnCategory(category.id, input)
      else await createOwnCategory(input)
      onSaved()
    } catch (failure) {
      setError('Shranjevanje ni uspelo. Poskusi znova.')
      if (failure instanceof JournalError) setFields(failure.fields)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="panel form" noValidate onSubmit={event => { event.preventDefault(); if (!busy) void save() }}>
      <h2>{category ? 'Uredi kategorijo' : 'Nova kategorija'}</h2>
      <label className="field">
        <span>Ime kategorije</span>
        <input value={name} aria-invalid={!!fields.name} onChange={event => setName(event.target.value)} />
        {fields.name && <small role="alert">{fields.name}</small>}
      </label>
      <label className="field">
        <span>Dnevni cilj (minute)</span>
        <input type="number" min={1} max={1440} value={goal} aria-invalid={!!fields.dailyGoalMinutes}
          onChange={event => setGoal(event.target.value)} />
        {fields.dailyGoalMinutes && <small role="alert">{fields.dailyGoalMinutes}</small>}
      </label>
      {error && <p role="alert">{error}</p>}
      <div className="row">
        <button type="button" className="outline" onClick={onCancel}>Prekliči</button>
        <button className="primary" disabled={busy}>Shrani kategorijo</button>
      </div>
    </form>
  )
}
