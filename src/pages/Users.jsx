import React, { useEffect, useState } from 'react'
import { getUsers, createUser, updateUser, deleteUser } from '../services/api'

const Users = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [form, setForm] = useState({ email: '', username: '', password: '', name: { firstname: '', lastname: '' } })

  // Load users from API and localStorage
  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await getUsers()
      const apiUsers = res.data || []
      // Load additional users from localStorage
      const localUsers = JSON.parse(localStorage.getItem('localUsers') || '[]')
      // Combine and remove duplicates based on id
      const combined = [...apiUsers, ...localUsers]
      const unique = combined.filter((user, index, self) => 
        index === self.findIndex(u => u.id === user.id)
      )
      setUsers(unique)
    } catch (err) { 
      console.error(err)
      // Fallback to localStorage if API fails
      const localUsers = JSON.parse(localStorage.getItem('localUsers') || '[]')
      setUsers(localUsers)
      alert('Failed to load users from server, showing local users')
    } finally { 
      setLoading(false) 
    }
  }

  // Save local users to localStorage
  const saveLocalUsers = (localUsers) => {
    localStorage.setItem('localUsers', JSON.stringify(localUsers))
  }

  useEffect(() => { fetchUsers() }, [])

  const handleDelete = async (id) => {
    try { 
      // Try to delete from API if it's an API user
      if (id <= 10) {
        await deleteUser(id)
      }
      // Remove from local state
      setUsers(users.filter(u => u.id !== id))
      // Update localStorage
      const localUsers = JSON.parse(localStorage.getItem('localUsers') || '[]')
      const updatedLocal = localUsers.filter(u => u.id !== id)
      saveLocalUsers(updatedLocal)
      setDeleteId(null)
      alert('User deleted successfully')
    } catch (err) { 
      console.error(err)
      alert(err?.response?.data?.message || 'Failed to delete user')
      setDeleteId(null)
    }
  }

  const handleEdit = (u) => { 
    setEditing(u.id)
    setForm({ 
      email: u.email, 
      username: u.username, 
      password: '', 
      name: { 
        firstname: u.name?.firstname || '', 
        lastname: u.name?.lastname || '' 
      } 
    }) 
  }

  const handleCreate = () => { 
    setEditing('new')
    setForm({ 
      email: '', 
      username: '', 
      password: '', 
      name: { firstname: '', lastname: '' } 
    }) 
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.username || !form.email) {
      alert('Username and Email are required')
      return
    }
    if (editing === 'new' && !form.password) {
      alert('Password is required for new users')
      return
    }
    try {
      if (editing === 'new') {
        // Create new user locally
        const newId = Math.max(...users.map(u => u.id), 10) + 1
        const newUser = { ...form, id: newId }
        const localUsers = JSON.parse(localStorage.getItem('localUsers') || '[]')
        const updatedLocal = [...localUsers, newUser]
        saveLocalUsers(updatedLocal)
        setUsers([...users, newUser])
        alert('User created successfully')
      } else {
        // Update user
        const updatedUser = { ...form, id: editing }
        if (editing <= 10) {
          // Try to update API user
          await updateUser(editing, form)
        } else {
          // Update local user
          const localUsers = JSON.parse(localStorage.getItem('localUsers') || '[]')
          const updatedLocal = localUsers.map(u => u.id === editing ? updatedUser : u)
          saveLocalUsers(updatedLocal)
        }
        setUsers(users.map(u => u.id === editing ? updatedUser : u))
        alert('User updated successfully')
      }
      setEditing(null)
    } catch (err) { 
      console.error(err)
      alert(err?.response?.data?.message || 'Failed to save user')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Users</h1>
              <p className="text-sm text-gray-500 mt-1">{users.length} registered users</p>
            </div>
            <button 
              onClick={handleCreate}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              New User
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 mb-4">No users yet</p>
            <button 
              onClick={handleCreate}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg"
            >
              Create User
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {users.map(u => (
              <div 
                key={u.id} 
                className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"
              >
                <div className="mb-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-700 font-semibold text-lg">
                        {u.username?.charAt(0).toUpperCase() || 'U'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-gray-900 truncate">
                        {u.username}
                      </h3>
                      <p className="text-sm text-gray-500 truncate">
                        {u.email}
                      </p>
                    </div>
                  </div>

                  {(u.name?.firstname || u.name?.lastname) && (
                    <div className="text-sm text-gray-600">
                      {u.name.firstname} {u.name.lastname}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button 
                    className="flex-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors"
                    onClick={() => handleEdit(u)}
                  >
                    Edit
                  </button>
                  <button 
                    className="px-3 py-2 border border-gray-200 hover:border-red-300 hover:bg-red-50 text-gray-600 hover:text-red-600 rounded-lg transition-colors"
                    onClick={() => setDeleteId(u.id)}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit/Create Modal */}
      {editing && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setEditing(null)}
        >
          <div 
            className="bg-white rounded-lg max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editing === 'new' ? 'Create User' : 'Edit User'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Username <span className="text-red-600">*</span>
                </label>
                <input 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" 
                  placeholder="username" 
                  value={form.username} 
                  onChange={(e) => setForm(f => ({ ...f, username: e.target.value }))} 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email <span className="text-red-600">*</span>
                </label>
                <input 
                  type="email"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" 
                  placeholder="email@example.com" 
                  value={form.email} 
                  onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Password {editing === 'new' && <span className="text-red-600">*</span>}
                </label>
                <input 
                  type="password" 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" 
                  placeholder={editing === 'new' ? 'password' : 'Leave blank to keep current'} 
                  value={form.password} 
                  onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))} 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    First Name
                  </label>
                  <input 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" 
                    placeholder="John" 
                    value={form.name.firstname} 
                    onChange={(e) => setForm(f => ({ ...f, name: { ...f.name, firstname: e.target.value } }))} 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Last Name
                  </label>
                  <input 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" 
                    placeholder="Doe" 
                    value={form.name.lastname} 
                    onChange={(e) => setForm(f => ({ ...f, name: { ...f.name, lastname: e.target.value } }))} 
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setEditing(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  {editing === 'new' ? 'Create' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteId && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setDeleteId(null)}
        >
          <div 
            className="bg-white rounded-lg max-w-sm w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Delete User?
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteId(null)}
                className="flex-1 px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleDelete(deleteId)}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Users