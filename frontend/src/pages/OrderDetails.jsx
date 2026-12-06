import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import api from '../api/client'

const STATUS_LABELS = {
  pending: '⏳ Pending',
  confirmed: '✅ Confirmed',
  preparing: '👨‍🍳 Preparing',
  ready: '🔔 Ready',
  completed: '🎉 Completed',
  cancelled: '❌ Cancelled',
}

export default function OrderDetails() {
  const { id } = useParams()
  const location = useLocation()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/orders/${id}/`)
      .then((res) => setOrder(res.data))
      .catch(() => setError('Order not found.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="center"><div className="spinner" /></div>
  if (error || !order) return <div className="center"><p className="error-text">⚠️ {error}</p><Link to="/orders" className="btn btn-primary">Back to Orders</Link></div>

  return (
    <div>
      <Link to="/orders" className="back-link">← Back to My Orders</Link>
      {location.state?.justPlaced && (
        <div className="success-banner">🎉 Order placed successfully! Your order number is <strong>{order.order_number}</strong>.</div>
      )}
      <div className="bill-card">
        <h1>Bill — {order.order_number}</h1>
        <p>Placed: {new Date(order.created_at).toLocaleString()}</p>
        <p>Status: <span className={`status-badge status-${order.status}`}>{STATUS_LABELS[order.status]}</span></p>
        <p>Payment: {order.payment_method.replace('_', ' ')} — <strong>{order.payment_status}</strong></p>
        <table className="bill-table">
          <thead>
            <tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id}>
                <td>{item.food_name}</td>
                <td>{item.quantity}</td>
                <td>৳{Number(item.unit_price).toFixed(2)}</td>
                <td>৳{Number(item.subtotal).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="bill-total">Total: ৳{Number(order.total_amount).toFixed(2)}</div>
      </div>
    </div>
  )
}
