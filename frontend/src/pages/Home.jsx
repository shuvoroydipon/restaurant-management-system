import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

export default function Home() {
  const [foods, setFoods] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/foods/')
      .then((res) => setFoods(res.data.slice(0, 6)))
      .catch(() => setFoods([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <section className="hero">
        <h1>Welcome to Dipon Restaurant 🍽️</h1>
        <p>Fresh, tasty food — order online and track your order live.</p>
        <Link to="/menu" className="btn btn-primary btn-large">Browse the Menu</Link>
      </section>

      <h2 className="section-title">Popular Dishes</h2>
      {loading ? (
        <div className="center"><div className="spinner" /></div>
      ) : foods.length === 0 ? (
        <p className="center">Menu is loading — please start the backend server (see README).</p>
      ) : (
        <div className="food-grid">
          {foods.map((food) => (
            <Link key={food.id} to={`/menu/${food.id}`} className="food-card">
              {food.image_src && <img src={food.image_src} alt={food.name} loading="lazy" />}
              <div className="food-info">
                <h3>{food.name}</h3>
                <span className="food-category">{food.category_name}</span>
                <span className="food-price">৳{Number(food.price).toFixed(2)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
