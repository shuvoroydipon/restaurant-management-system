import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

export default function AdminTables() {
  const [tables, setTables] = useState([])
  const [number, setNumber] = useState('')
  const [capacity, setCapacity] = useState(4)
  const [error, setError] = useState('')

  const load = () => api.get('/tables/').then((res) => setTables(res.data))
  useEffect(() => { load().catch(() => setError('Could not load tables.')) }, [])

  const addTable = async (e) => {
    e.preventDefault()
    try {
      await api.post('/tables/', { number: Number(number), capacity: Number(capacity), status: 'available' })
      setNumber(''); setCapacity(4); load()
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Could not add table.'))
    }
  }

  const changeStatus = async (table, status) => {
    await api.patch(`/tables/${table.id}/`, { status })
    load()
  }

  const remove = async (table) => {
    if (!window.confirm(`Delete Table ${table.number}?`)) return
    await api.delete(`/tables/${table.id}/`)
    load()
  }

  return (
    <div>
      <Link to="/admin" className="back-link">← Back to Dashboard</Link>
      <h1 className="page-title">Table Management</h1>
      {error && <p className="error-text">{error}</p>}
      <form className="card form-card" onSubmit={addTable}>
        <h2>Add Table</h2>
        <div className="form-grid">
          <label>Table Number<input type="number" min="1" value={number} onChange={(e) => setNumber(e.target.value)} required /></label>
          <label>Seating Capacity<input type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} required /></label>
        </div>
        <div className="form-actions"><button className="btn btn-primary" type="submit">Add Table</button></div>
      </form>
      <div className="table-wrap">
        <table className="student-table">
          <thead><tr><th>Table</th><th>Capacity</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {tables.map((t) => (
              <tr key={t.id}>
                <td className="student-name">Table {t.number}</td>
                <td>{t.capacity} seats</td>
                <td><span className={`status-badge status-${t.status}`}>{t.status}</span></td>
                <td className="actions">
                  <select value={t.status} onChange={(e) => changeStatus(t, e.target.value)} className="select">
                    <option value="available">Available</option>
                    <option value="reserved">Reserved</option>
                    <option value="occupied">Occupied</option>
                  </select>
                  <button className="btn btn-danger" onClick={() => remove(t)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
