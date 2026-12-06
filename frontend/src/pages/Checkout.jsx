import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/client'

export default function Checkout() {
  const navigate = useNavigate()
  const [cart, setCart] = useState(null)
  const [tables, setTables] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [tableId, setTableId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [placing, setPlacing] = useState(false)

  useEffect(() => {
    Promise.all([api.get('/cart/'), api.get('/tables/')])
      .then(([cartRes, tablesRes]) => {
        setCart(cartRes.data)
        setTables(tablesRes.data.filter((t) => t.status === 'available'))
      })
      .catch(() => setError('Could not load checkout.'))
      .finally(() => setLoading(false))
  }, [])

  const placeOrder = async () => {
    setPlacing(true)
    setError('')
    try {
      const res = await api.post('/orders/', {
        payment_method: paymentMethod,
        table: tableId || null,
      })
      navigate(`/orders/${res.data.id}`, { state: { justPlaced: true } })
    } catch (err) {
      setError(err.response?.data?.error || 'Could not place the order. Please try again.')
      setPlacing(false)
    }
  }

  if (loading) return <div className="center"><div className="spinner" /></div>
  if (!cart || cart.items.length === 0) {
    return <div className="center"><h2>Your cart is empty</h2><Link to="/menu" className="btn btn-primary">Browse Menu</Link></div>
  }

  return (
    <div>
      <h1 className="page-title">Checkout</h1>
      {error && <p className="error-text">{error}</p>}
      <div className="cart-layout">
        <div className="checkout-form">
          <h2>Order Details</h2>
          <label>Table (optional)
            <select value={tableId} onChange={(e) => setTableId(e.target.value)}>
              <option value="">Takeaway / No table</option>
              {tables.map((t) => (
                <option key={t.id} value={t.id}>Table {t.number} — seats {t.capacity}</option>
              ))}
            </select>
          </label>
          <label>Payment Method
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="mobile_banking">Mobile Banking (bKash / Nagad)</option>
            </select>
          </label>
          <p className="hint">Payment is simulated for this assignment — no real money is charged.</p>
          <button className="btn btn-primary btn-block" onClick={placeOrder} disabled={placing}>
            {placing ? 'Placing order...' : `Place Order — ৳${Number(cart.total).toFixed(2)}`}
          </button>
        </div>
        <aside className="cart-summary">
          <h2>Bill</h2>
          {cart.items.map((item) => (
            <div key={item.id} className="summary-row">
              <span>{item.food_name} × {item.quantity}</span>
              <span>৳{Number(item.subtotal).toFixed(2)}</span>
            </div>
          ))}
          <div className="summary-row"><span>Subtotal</span><span>৳{Number(cart.total).toFixed(2)}</span></div>
          <div className="summary-row summary-total"><span>Total</span><span>৳{Number(cart.total).toFixed(2)}</span></div>
          <p className="hint">Total is calculated on the backend from the menu prices.</p>
        </aside>
      </div>
    </div>
  )
}
