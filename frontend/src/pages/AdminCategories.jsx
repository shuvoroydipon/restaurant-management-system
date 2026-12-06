import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  const load = () => api.get('/categories/').then((res) => setCategories(res.data))
  useEffect(() => { load().catch(() => setError('Could not load categories.')) }, [])

  const submit = async (e) => {
    e.preventDefault()
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}/`, { name, description })
      } else {
        await api.post('/categories/', { name, description })
      }
      setName(''); setDescription(''); setEditingId(null); load()
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Could not save category.'))
    }
  }

  const remove = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"? Its food items will also be deleted.`)) return
    await api.delete(`/categories/${cat.id}/`)
    load()
  }

  return (
    <div>
      <Link to="/admin" className="back-link">← Back to Dashboard</Link>
      <h1 className="page-title">Category Management</h1>
      {error && <p className="error-text">{error}</p>}
      <form className="card form-card" onSubmit={submit}>
        <h2>{editingId ? 'Edit Category' : 'Add Category'}</h2>
        <div className="form-grid">
          <label>Category Name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
          <label>Description<input value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" type="submit">{editingId ? 'Update' : 'Add Category'}</button>
          {editingId && <button className="btn btn-outline" type="button" onClick={() => { setEditingId(null); setName(''); setDescription('') }}>Cancel</button>}
        </div>
      </form>
      <div className="table-wrap">
        <table className="student-table">
          <thead><tr><th>Name</th><th>Description</th><th>Actions</th></tr></thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="student-name">{c.name}</td>
                <td>{c.description}</td>
                <td className="actions">
                  <button className="btn btn-edit" onClick={() => { setEditingId(c.id); setName(c.name); setDescription(c.description || '') }}>Edit</button>
                  <button className="btn btn-danger" onClick={() => remove(c)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
