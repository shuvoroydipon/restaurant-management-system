import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

const EMPTY = { name: '', description: '', category: '', price: '', image_url: '', is_available: true }

export default function AdminFoods() {
  const [foods, setFoods] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = async () => {
    const [foodsRes, catsRes] = await Promise.all([api.get('/foods/'), api.get('/categories/')])
    setFoods(foodsRes.data)
    setCategories(catsRes.data)
  }

  useEffect(() => { load().catch(() => setError('Could not load food items.')) }, [])

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const payload = { ...form, price: Number(form.price), category: Number(form.category) }
    try {
      if (editingId) {
        await api.put(`/foods/${editingId}/`, payload)
        setMessage('✅ Food item updated.')
      } else {
        await api.post('/foods/', payload)
        setMessage('✅ Food item added.')
      }
      setForm(EMPTY)
      setEditingId(null)
      load()
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Could not save food item.'))
    }
  }

  const edit = (food) => {
    setEditingId(food.id)
    setForm({ name: food.name, description: food.description || '', category: food.category, price: food.price, image_url: food.image_url || '', is_available: food.is_available })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const remove = async (food) => {
    if (!window.confirm(`Delete "${food.name}"?`)) return
    await api.delete(`/foods/${food.id}/`)
    load()
  }

  const toggleAvailable = async (food) => {
    await api.patch(`/foods/${food.id}/`, { is_available: !food.is_available })
    load()
  }

  return (
    <div>
      <Link to="/admin" className="back-link">← Back to Dashboard</Link>
      <h1 className="page-title">Food Management</h1>
      {message && <div className="message">{message}</div>}
      {error && <p className="error-text">{error}</p>}
      <form className="card form-card" onSubmit={submit}>
        <h2>{editingId ? 'Edit Food Item' : 'Add Food Item'}</h2>
        <div className="form-grid">
          <label>Food Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Price (৳)<input type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></label>
          <label>Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
              <option value="">Select Category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>Image URL (optional)<input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." /></label>
          <label>Description<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <label>Available
            <select value={form.is_available ? 'yes' : 'no'} onChange={(e) => setForm({ ...form, is_available: e.target.value === 'yes' })}>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" type="submit">{editingId ? 'Update' : 'Add Food'}</button>
          {editingId && <button className="btn btn-outline" type="button" onClick={() => { setEditingId(null); setForm(EMPTY) }}>Cancel</button>}
        </div>
      </form>

      <div className="table-wrap">
        <table className="student-table">
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Available</th><th>Actions</th></tr></thead>
          <tbody>
            {foods.map((f) => (
              <tr key={f.id}>
                <td className="student-name">{f.name}</td>
                <td>{f.category_name}</td>
                <td>৳{Number(f.price).toFixed(2)}</td>
                <td>{f.is_available ? '✅' : '❌'}</td>
                <td className="actions">
                  <button className="btn btn-edit" onClick={() => toggleAvailable(f)}>{f.is_available ? 'Hide' : 'Show'}</button>
                  <button className="btn btn-edit" onClick={() => edit(f)}>Edit</button>
                  <button className="btn btn-danger" onClick={() => remove(f)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
