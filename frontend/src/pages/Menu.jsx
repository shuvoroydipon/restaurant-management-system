import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function Menu() {
  const { user } = useAuth()
  const [foods, setFoods] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [toast, setToast] = useState('')

  const loadFoods = async () => {
    setLoading(true)
    setError('')
    try {
      const [foodsRes, catsRes] = await Promise.all([
        api.get('/foods/'),
        api.get('/categories/'),
      ])
      setFoods(foodsRes.data)
      setCategories(catsRes.data)
    } catch {
      setError('Could not load the menu. Is the backend server running on http://localhost:8000?')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadFoods() }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2500)
    return () => clearTimeout(t)
  }, [toast])

  const addToCart = async (food) => {
    if (!user) {
      setToast('Please login first to add items to your cart.')
      return
    }
    try {
      await api.post('/cart/', { food: food.id, quantity: 1 })
      setToast(`✅ ${food.name} added to cart!`)
    } catch (err) {
      setToast(err.response?.data?.error || 'Could not add to cart.')
    }
  }

  const visible = foods.filter((f) => {
    const okSearch = !search.trim() || f.name.toLowerCase().includes(search.trim().toLowerCase())
    const okCat = category === 'all' || String(f.category) === category
    return okSearch && okCat
  })

  if (loading) return <div className="center"><div className="spinner" /><p>Loading menu...</p></div>
  if (error) return <div className="center"><p className="error-text">⚠️ {error}</p><button className="btn btn-primary" onClick={loadFoods}>Try Again</button></div>

  return (
    <div>
      <h1 className="page-title">Food Menu</h1>
      <div className="controls">
        <input className="search-input" placeholder="🔍 Search food..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {visible.length === 0 ? (
        <p className="center">No food found. Try a different search or category.</p>
      ) : (
        <div className="food-grid">
          {visible.map((food) => (
            <article key={food.id} className="food-card">
              <Link to={`/menu/${food.id}`}>
                {food.image_src && <img src={food.image_src} alt={food.name} loading="lazy" />}
              </Link>
              <div className="food-info">
                <span className="food-category">{food.category_name}</span>
                <Link to={`/menu/${food.id}`} className="food-name">{food.name}</Link>
                <p className="food-desc">{food.description}</p>
                <div className="food-footer">
                  <span className="food-price">৳{Number(food.price).toFixed(2)}</span>
                  <button className="btn btn-primary" onClick={() => addToCart(food)}>Add to Cart</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
