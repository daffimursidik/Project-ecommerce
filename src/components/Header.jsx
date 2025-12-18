import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Header = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="font-bold text-xl text-indigo-600">Ecommerce</Link>
          <nav className="flex gap-3 text-sm">
            <Link to="/products" className="text-gray-600 hover:text-indigo-500">Products</Link>
            <Link to="/carts" className="text-gray-600 hover:text-indigo-500">Carts</Link>
            <Link to="/users" className="text-gray-600 hover:text-indigo-500">Users</Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {user?.username ? (
            <>
              <div className="text-sm text-gray-700">{user.username}</div>
              <button className="text-sm bg-indigo-600 text-white px-3 py-1 rounded" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <Link to="/login" className="text-sm text-indigo-600">Login</Link>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
