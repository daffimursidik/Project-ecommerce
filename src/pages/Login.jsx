import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const Login = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showRegister, setShowRegister] = useState(false)
  const [registerForm, setRegisterForm] = useState({ email: '', username: '', password: '', name: { firstname: '', lastname: '' } })
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await login(username, password)
      if (res.success) {
        navigate('/products')
      } else setError('Login failed. Please check your credentials.')
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    if (!registerForm.username || !registerForm.email || !registerForm.password) {
      alert('Username, Email, and Password are required')
      return
    }
    try {
      // Create user locally
      const localUsers = JSON.parse(localStorage.getItem('localUsers') || '[]')
      const newId = Math.max(...localUsers.map(u => u.id || 0), 10) + 1
      const newUser = { ...registerForm, id: newId }
      const updatedLocal = [...localUsers, newUser]
      localStorage.setItem('localUsers', JSON.stringify(updatedLocal))
      
      // Auto login after register
      const res = await login(registerForm.username, registerForm.password)
      if (res.success) {
        navigate('/products')
      } else {
        alert('Registration successful, but login failed. Please try logging in manually.')
      }
      setShowRegister(false)
    } catch (err) {
      console.error(err)
      alert('Failed to register')
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Login</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label className="text-sm">Username</label>
        <input className="border px-3 py-2 rounded" value={username} onChange={(e) => setUsername(e.target.value)} />
        <label className="text-sm">Password</label>
        <input type="password" className="border px-3 py-2 rounded" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <div className="text-sm text-red-600">{error}</div>}
        <button className="bg-indigo-600 text-white px-4 py-2 rounded mt-3" disabled={loading}>{loading ? 'Loading...' : 'Login'}</button>
        <div className="mt-3 text-center">
          <button type="button" className="text-sm text-indigo-600 hover:underline" onClick={() => setShowRegister(true)}>Belum punya akun? Daftar di sini</button>
        </div>
      </form>

      {/* Register Modal */}
      {showRegister && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowRegister(false)}>
          <div className="bg-white rounded-lg max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Daftar Akun Baru</h3>
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Username <span className="text-red-600">*</span></label>
                <input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm" placeholder="username" value={registerForm.username} onChange={(e) => setRegisterForm(f => ({ ...f, username: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email <span className="text-red-600">*</span></label>
                <input type="email" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm" placeholder="email@example.com" value={registerForm.email} onChange={(e) => setRegisterForm(f => ({ ...f, email: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password <span className="text-red-600">*</span></label>
                <input type="password" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm" placeholder="password" value={registerForm.password} onChange={(e) => setRegisterForm(f => ({ ...f, password: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">First Name</label>
                  <input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm" placeholder="John" value={registerForm.name.firstname} onChange={(e) => setRegisterForm(f => ({ ...f, name: { ...f.name, firstname: e.target.value } }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Last Name</label>
                  <input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm" placeholder="Doe" value={registerForm.name.lastname} onChange={(e) => setRegisterForm(f => ({ ...f, name: { ...f.name, lastname: e.target.value } }))} />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowRegister(false)} className="flex-1 px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg transition-colors">Batal</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">Daftar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Login
