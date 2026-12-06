import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function FoodDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [food, setFood] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [toast, setToast] = useState('')

  useEffect(() => {
    api.get(`/foods/${id}/`)
      .then((res) => setFood(res.data))
      .catch(() => setError('Food item not found.'))
      .finally(() => setLoading(false))
  }, [id])

  const addToCart = async () => {
    if (!user) { navigate('/login'); return }
    try {
      await api.post('/cart/', { food: food.id, quantity })
      setToast(`✅ ${quantity} × ${food.name} added to cart!`)
    } catch (err) {
      setToast(err.response?.data?.error || 'Could not add to cart.')
    }
  }

  if (loading) return <div className="center"><div className="spinner" /></div>
  if (error || !food) return <div className="center"><p className="error-text">⚠️ {error}</p><Link to="/menu" className="btn btn-primary">Back to Menu</Link></div>

  return (
    <div className="details">
      <Link to="/menu" className="back-link">← Back to Menu</Link>
      <div className="details-grid">
        {food.image_src && <img src={food.image_src} alt={food.name} className="details-image" />}
        <div className="details-info">
          <span className="food-category">{food.category_name}</span>
          <h1>{food.name}</h1>
          <p className="details-price">৳{Number(food.price).toFixed(2)}</p>
          <p className="details-description">{food.description}</p>
          <p>{food.is_available ? '✅ Available now' : '❌ Currently unavailable'}</p>
          <div className="qty-row">
            <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
            <span>{quantity}</span>
            <button onClick={() => setQuantity(quantity + 1)}>+</button>
          </div>
          <button className="btn btn-primary btn-large" onClick={addToCart} disabled={!food.is_available}>
            Add to Cart — ৳{(Number(food.price) * quantity).toFixed(2)}
          </button>
        </div>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
