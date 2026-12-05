import { useState } from 'react'
import type { OwnCategory } from '../../api/categories'
import CategoryGoalForm from './CategoryGoalForm'
import CategoryGoalList from './category-list/CategoryGoalList'
import { useOwnCategories } from './useOwnCategories'

export default function GoalsScreen({ onChanged }: { onChanged: () => void }) {
  const { categories, minutesToday, loading, error, reload, remove } = useOwnCategories()
  const [editing, setEditing] = useState<OwnCategory | 'new' | null>(null)
  const [deleting, setDeleting] = useState<OwnCategory | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [busy, setBusy] = useState(false)

  const saved = () => {
    setEditing(null)
    void reload()
    onChanged()
  }

  const confirmDelete = async () => {
    if (!deleting || busy) return
    setBusy(true)
    setDeleteError('')
    try {
      await remove(deleting.id)
      setDeleting(null)
      onChanged()
    } catch {
      setDeleteError('Brisanje ni uspelo. Poskusi znova.')
    } finally {
      setBusy(false)
    }
  }

  if (editing) {
    return <CategoryGoalForm category={editing === 'new' ? undefined : editing} onSaved={saved} onCancel={() => setEditing(null)} />
  }

  return (
    <section>
      <div className="head">
        <div>
          <h1>Cilji & kategorije<span>.</span></h1>
          <p>Majhne namere, ki oblikujejo tvoj dan.</p>
        </div>
        <button className="primary" onClick={() => setEditing('new')}>＋ Dodaj kategorijo</button>
      </div>
      {loading && <p role="status">Nalagam kategorije …</p>}
      {error && <div role="alert">{error} <button className="outline" onClick={() => void reload()}>Poskusi znova</button></div>}
      {!loading && !error && categories.length === 0 && (
        <div className="panel empty">
          <h2>Še nimaš kategorij</h2>
          <p>Dodaj prvo kategorijo in določi, čemu želiš nameniti čas.</p>
        </div>
      )}
      <CategoryGoalList categories={categories} minutesToday={minutesToday} onEdit={setEditing} onDelete={setDeleting} />
      {deleting && (
        <div className="shade">
          <div className="panel modal" role="dialog" aria-modal="true" aria-label="Potrditev brisanja">
            <h2>Izbrišem kategorijo {deleting.name}?</h2>
            <p>Ne bo več na voljo za nove aktivnosti. Pretekle aktivnosti ostanejo shranjene.</p>
            {deleteError && <p role="alert">{deleteError}</p>}
            <div className="row">
              <button className="outline" onClick={() => setDeleting(null)} disabled={busy}>Prekliči</button>
              <button className="danger" onClick={() => void confirmDelete()} disabled={busy}>Potrdi brisanje</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
