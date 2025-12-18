import React, { useEffect, useState } from 'react'
import api, { getCarts, createCart, deleteCart } from '../services/api'

const Carts = () => {
  const [carts, setCarts] = useState([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ userId: 1, productId: '', quantity: 1 })
  const [showForm, setShowForm] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  const fetchCarts = async () => {
    setLoading(true)
    try { 
      const res = await getCarts()
      let list = res.data || []
      const localAdded = JSON.parse(localStorage.getItem('local_added_carts') || '[]')
      const localDeletedRaw = JSON.parse(localStorage.getItem('local_deleted_carts') || '[]')
      const localDeleted = Array.isArray(localDeletedRaw) ? localDeletedRaw.map(String) : []

      list = list.filter(c => !localDeleted.includes(String(c.id)))
      list = [...localAdded, ...list]
      setCarts(list) 
    } catch (err) { 
      console.error(err)
      alert('Failed to load carts')
    } finally { 
      setLoading(false) 
    }
  }

  useEffect(() => { fetchCarts() }, [])

  const handleDelete = async (id) => {
    try { 
      if (!String(id).startsWith('local-')) {
        await deleteCart(id)
        
        const localDeletedRaw = JSON.parse(localStorage.getItem('local_deleted_carts') || '[]')
        const localDeleted = Array.isArray(localDeletedRaw) ? localDeletedRaw.map(String) : []
        if (!localDeleted.includes(String(id))) {
          localDeleted.push(String(id))
          localStorage.setItem('local_deleted_carts', JSON.stringify(localDeleted))
        }
      } else {
        const localAdded = JSON.parse(localStorage.getItem('local_added_carts') || '[]')
        const keep = localAdded.filter(c => String(c.id) !== String(id))
        localStorage.setItem('local_added_carts', JSON.stringify(keep))
      }

      setCarts(carts.filter(c => String(c.id) !== String(id)))
      setDeleteId(null)
      alert('Cart deleted successfully')
    } catch (err) { 
      console.error(err)
      alert(err?.response?.data?.message || 'Failed to delete cart')
      setDeleteId(null)
    }
  }

  const handleCreateCart = async (e) => {
    e.preventDefault()
    if (!form.productId) {
      alert('Product ID is required')
      return
    }
    try {
      const localId = `local-${Date.now()}`
      const newC = { 
        id: localId,
        userId: Number(form.userId), 
        date: new Date().toISOString().slice(0,10), 
        products: [{ 
          productId: Number(form.productId), 
          quantity: Number(form.quantity) 
        }] 
      }
      
      // Simpan ke local storage
      const localAdded = JSON.parse(localStorage.getItem('local_added_carts') || '[]')
      localAdded.push(newC)
      localStorage.setItem('local_added_carts', JSON.stringify(localAdded))
      
      setCarts([newC, ...carts])
      setForm({ userId: 1, productId: '', quantity: 1 })
      setShowForm(false)
      alert('Cart created successfully')
    } catch (err) { 
      console.error(err)
      alert(err?.response?.data?.message || 'Failed to create cart')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Shopping Carts</h1>
              <p className="text-sm text-gray-500 mt-1">{carts.length} total carts</p>
            </div>
            <button 
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {showForm ? 'Cancel' : 'New Cart'}
            </button>
          </div>

          {/* Create Form */}
          {showForm && (
            <div className="mt-5 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Create New Cart</h3>
              <form onSubmit={handleCreateCart} className="flex flex-wrap gap-3 items-end">
                <div className="flex-1 min-w-[120px]">
                  <label className="block text-xs text-gray-600 mb-1">User ID</label>
                  <input 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" 
                    value={form.userId} 
                    onChange={(e) => setForm(f => ({ ...f, userId: e.target.value }))} 
                    placeholder="1"
                    type="number"
                  />
                </div>
                <div className="flex-1 min-w-[120px]">
                  <label className="block text-xs text-gray-600 mb-1">
                    Product ID <span className="text-red-600">*</span>
                  </label>
                  <input 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" 
                    value={form.productId} 
                    onChange={(e) => setForm(f => ({ ...f, productId: e.target.value }))} 
                    placeholder="Product ID"
                    type="number"
                  />
                </div>
                <div className="flex-1 min-w-[120px]">
                  <label className="block text-xs text-gray-600 mb-1">Quantity</label>
                  <input 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" 
                    value={form.quantity} 
                    onChange={(e) => setForm(f => ({ ...f, quantity: e.target.value }))} 
                    placeholder="1" 
                    type="number"
                    min="1"
                  />
                </div>
                <button 
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors" 
                  type="submit"
                >
                  Create
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
        ) : carts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 mb-4">No carts yet</p>
            <button 
              onClick={() => setShowForm(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg"
            >
              Create Cart
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {carts.map(c => (
              <div key={c.id} className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-base font-semibold text-gray-900">Cart #{c.id}</h3>
                    <p className="text-sm text-gray-500 mt-0.5">User ID: {c.userId}</p>
                  </div>
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded">
                    {c.products?.length || 0} items
                  </span>
                </div>

                <div className="text-xs text-gray-500 mb-4">
                  {c.date}
                </div>

                {c.products && c.products.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-medium text-gray-700 mb-2">Products:</p>
                    <div className="space-y-1.5">
                      {c.products.map(p => (
                        <div 
                          key={p.productId} 
                          className="flex justify-between items-center text-sm bg-gray-50 px-3 py-2 rounded"
                        >
                          <span className="text-gray-700">Product #{p.productId}</span>
                          <span className="text-gray-500 text-xs">Qty: {p.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button 
                  className="w-full px-3 py-2 border border-gray-200 hover:border-red-300 hover:bg-red-50 text-gray-600 hover:text-red-600 text-sm font-medium rounded-lg transition-colors"
                  onClick={() => setDeleteId(c.id)}
                >
                  Delete Cart
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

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
              Delete Cart?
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

export default Carts