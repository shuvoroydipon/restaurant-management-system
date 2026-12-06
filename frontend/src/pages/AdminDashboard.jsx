import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/dashboard/')
      .then((res) => setStats(res.data))
      .catch(() => setError('Could not load dashboard.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="center"><div className="spinner" /></div>
  if (error || !stats) return <div className="center"><p className="error-text">⚠️ {error}</p></div>

  const cards = [
    { label: 'Total Food Items', value: stats.total_food_items },
    { label: 'Total Categories', value: stats.total_categories },
    { label: 'Total Customers', value: stats.total_customers },
    { label: 'Total Orders', value: stats.total_orders },
    { label: "Today's Orders", value: stats.today_orders },
    { label: 'Total Sales (Completed)', value: `৳${Number(stats.total_sales).toFixed(2)}` },
  ]

  return (
    <div>
      <h1 className="page-title">Admin Dashboard</h1>
      <div className="admin-nav">
        <Link to="/admin/foods" className="btn btn-outline">🍕 Food Management</Link>
        <Link to="/admin/categories" className="btn btn-outline">📂 Categories</Link>
        <Link to="/admin/tables" className="btn btn-outline">🪑 Tables</Link>
        <Link to="/admin/orders" className="btn btn-outline">📋 Orders</Link>
      </div>
      <div className="stat-grid">
        {cards.map((c) => (
          <div key={c.label} className="stat-card">
            <span className="stat-value">{c.value}</span>
            <span className="stat-label">{c.label}</span>
          </div>
        ))}
      </div>
      <h2 className="section-title">Recent Orders</h2>
      {stats.recent_orders.length === 0 ? (
        <p className="center">No orders yet.</p>
      ) : (
        <div className="order-list">
          {stats.recent_orders.map((o) => (
            <Link key={o.id} to="/admin/orders" className="order-card">
              <strong>{o.order_number}</strong>
              <span>{o.customer_name}</span>
              <span className={`status-badge status-${o.status}`}>{o.status}</span>
              <strong>৳{Number(o.total_amount).toFixed(2)}</strong>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
