import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/client'

export default function CartPage() {
  const navigate = useNavigate()
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadCart = () => {
    api.get('/cart/')
      .then((res) => setCart(res.data))
      .catch(() => setError('Could not load your cart.'))
      .finally(() => setLoading(false))
  }

  useEffect(loadCart, [])

  const changeQty = async (item, delta) => {
    const newQty = item.quantity + delta
    await api.patch(`/cart/items/${item.id}/`, { quantity: newQty })
    loadCart()
  }

  const removeItem = async (item) => {
    if (!window.confirm(`Remove ${item.food_name} from the cart?`)) return
    await api.delete(`/cart/items/${item.id}/`)
    loadCart()
  }

  const clearCart = async () => {
    if (!window.confirm('Clear the whole cart?')) return
    await api.delete('/cart/')
    loadCart()
  }

  if (loading) return <div className="center"><div className="spinner" /></div>
  if (error) return <div className="center"><p className="error-text">⚠️ {error}</p></div>
  if (!cart || cart.items.length === 0) {
    return (
      <div className="center">
        <p className="empty-cart">🛒</p>
        <h2>Your cart is empty</h2>
        <p>Add some food from the menu to see it here.</p>
        <Link to="/menu" className="btn btn-primary">Browse Menu</Link>
      </div>
    )
  }

  return (
    <div>
      <h1 className="page-title">Your Cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {cart.items.map((item) => (
            <div key={item.id} className="cart-item">
              {item.food_image && <img src={item.food_image} alt={item.food_name} className="cart-item-image" />}
              <div className="cart-item-info">
                <span className="cart-item-title">{item.food_name}</span>
                <span className="product-price">৳{Number(item.unit_price).toFixed(2)} each</span>
              </div>
              <div className="quantity-controls">
                <button onClick={() => changeQty(item, -1)}>−</button>
                <span>{item.quantity}</span>
                <button onClick={() => changeQty(item, 1)}>+</button>
              </div>
              <span className="cart-item-total">৳{Number(item.subtotal).toFixed(2)}</span>
              <button className="btn btn-danger" onClick={() => removeItem(item)}>Remove</button>
            </div>
          ))}
          <button className="btn btn-outline" onClick={clearCart}>Clear Cart</button>
        </div>
        <aside className="cart-summary">
          <h2>Order Summary</h2>
          <div className="summary-row"><span>Subtotal</span><span>৳{Number(cart.total).toFixed(2)}</span></div>
          <div className="summary-row summary-total"><span>Total</span><span>৳{Number(cart.total).toFixed(2)}</span></div>
          <button className="btn btn-primary btn-block" onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
          <Link to="/menu" className="btn btn-outline btn-block">Continue Shopping</Link>
        </aside>
      </div>
    </div>
  )
}
