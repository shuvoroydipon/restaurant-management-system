import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

const STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    api.get('/orders/')
      .then((res) => setOrders(res.data))
      .catch(() => setError('Could not load orders.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const updateStatus = async (order, status) => {
    await api.patch(`/orders/${order.id}/`, { status })
    load()
  }

  const markPaid = async (order) => {
    await api.patch(`/orders/${order.id}/`, { payment_status: 'paid' })
    load()
  }

  if (loading) return <div className="center"><div className="spinner" /></div>
  if (error) return <div className="center"><p className="error-text">⚠️ {error}</p></div>

  return (
    <div>
      <Link to="/admin" className="back-link">← Back to Dashboard</Link>
      <h1 className="page-title">Order Management ({orders.length})</h1>
      {orders.length === 0 ? (
        <p className="center">No orders yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="student-table">
            <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="student-name">{o.order_number}</td>
                  <td>{o.customer_name}</td>
                  <td>{o.items.map((i) => `${i.food_name} × ${i.quantity}`).join(', ')}</td>
                  <td>৳{Number(o.total_amount).toFixed(2)}</td>
                  <td>
                    {o.payment_method.replace('_', ' ')} — {o.payment_status}
                    {o.payment_status === 'pending' && (
                      <button className="btn btn-edit" onClick={() => markPaid(o)}>Mark Paid</button>
                    )}
                  </td>
                  <td>
                    <select value={o.status} onChange={(e) => updateStatus(o, e.target.value)} className="select">
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>{new Date(o.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
