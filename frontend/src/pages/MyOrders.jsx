import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

const STATUS_LABELS = {
  pending: '⏳ Pending',
  confirmed: '✅ Confirmed',
  preparing: '👨‍🍳 Preparing',
  ready: '🔔 Ready',
  completed: '🎉 Completed',
  cancelled: '❌ Cancelled',
}

export default function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/orders/')
      .then((res) => setOrders(res.data))
      .catch(() => setError('Could not load your orders.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="center"><div className="spinner" /></div>
  if (error) return <div className="center"><p className="error-text">⚠️ {error}</p></div>
  if (orders.length === 0) {
    return (
      <div className="center">
        <p className="empty-cart">📋</p>
        <h2>No orders yet</h2>
        <p>Order some food and it will appear here.</p>
        <Link to="/menu" className="btn btn-primary">Browse Menu</Link>
      </div>
    )
  }

  return (
    <div>
      <h1 className="page-title">My Orders</h1>
      <div className="order-list">
        {orders.map((order) => (
          <Link key={order.id} to={`/orders/${order.id}`} className="order-card">
            <div>
              <strong>{order.order_number}</strong>
              <span className="order-date">{new Date(order.created_at).toLocaleString()}</span>
            </div>
            <span className={`status-badge status-${order.status}`}>{STATUS_LABELS[order.status]}</span>
            <strong>৳{Number(order.total_amount).toFixed(2)}</strong>
          </Link>
        ))}
      </div>
    </div>
  )
}
