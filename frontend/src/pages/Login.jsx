import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const user = await login(form.username, form.password)
      navigate(user.is_admin ? '/admin' : '/menu')
    } catch {
      setError('Invalid username or password.')
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Login</h1>
        {error && <p className="error-text">{error}</p>}
        <label>Username
          <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
        </label>
        <label>Password
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>
        <button className="btn btn-primary btn-block" type="submit">Login</button>
        <p className="auth-switch">No account? <Link to="/register">Register here</Link></p>
        <p className="demo-hint">Demo admin: <b>admin / admin123</b><br />Demo customer: <b>dipon / dipon123</b></p>
      </form>
    </div>
  )
}
