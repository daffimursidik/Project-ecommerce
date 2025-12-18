import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import api, { getProducts, deleteProduct } from '../services/api'

const Products = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const navigate = useNavigate()

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const res = await getProducts()
      let list = res.data || []
      const localAdded = JSON.parse(localStorage.getItem('local_added_products') || '[]')
      const localUpdated = JSON.parse(localStorage.getItem('local_updated_products') || '{}')
      const localDeletedRaw = JSON.parse(localStorage.getItem('local_deleted_products') || '[]')
      const localDeleted = Array.isArray(localDeletedRaw) ? localDeletedRaw.map(String) : []

      list = list.map(p => {
        const override = localUpdated[String(p.id)]
        return override ? { ...p, ...override } : p
      }).filter(p => !localDeleted.includes(String(p.id)))

      list = [...localAdded, ...list]
      setProducts(list)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const location = useLocation()
  useEffect(() => { fetchProducts() }, [location.key])

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 250)
    return () => clearTimeout(t)
  }, [searchTerm])

  const displayedProducts = useMemo(() => {
    if (!debouncedSearch) return products
    const q = debouncedSearch.toLowerCase()
    return products.filter(p => {
      const title = String(p.title || '').toLowerCase()
      const category = String(p.category || '').toLowerCase()
      const desc = String(p.description || '').toLowerCase()
      const id = String(p.id || '').toLowerCase()
      return title.includes(q) || category.includes(q) || desc.includes(q) || id.includes(q)
    })
  }, [products, debouncedSearch])

  const handleDelete = async (id) => {
    if (!id) return
    
    try {
      if (!String(id).startsWith('local-')) {
        await deleteProduct(id)
        
        const localDeletedRaw = JSON.parse(localStorage.getItem('local_deleted_products') || '[]')
        const localDeleted = Array.isArray(localDeletedRaw) ? localDeletedRaw.map(String) : []
        if (!localDeleted.includes(String(id))) {
          localDeleted.push(String(id))
          localStorage.setItem('local_deleted_products', JSON.stringify(localDeleted))
        }
        
        const localUpdated = JSON.parse(localStorage.getItem('local_updated_products') || '{}')
        if (localUpdated[String(id)]) {
          delete localUpdated[String(id)]
          localStorage.setItem('local_updated_products', JSON.stringify(localUpdated))
        }
      } else {
        const localAdded = JSON.parse(localStorage.getItem('local_added_products') || '[]')
        const keep = localAdded.filter(p => String(p.id) !== String(id))
        localStorage.setItem('local_added_products', JSON.stringify(keep))
      }

      try {
        const localAddedAll = JSON.parse(localStorage.getItem('local_added_products') || '[]')
        const filtered = localAddedAll.filter(p => String(p.id) !== String(id))
        localStorage.setItem('local_added_products', JSON.stringify(filtered))
      } catch (e) {}
      
      setProducts(products.filter(p => String(p.id) !== String(id)))
      setDeleteId(null)
      alert('Product deleted successfully')
    } catch (err) {
      console.error('Delete error:', err)
      alert(err?.response?.data?.message || 'Failed to delete product. Please try again.')
      setDeleteId(null)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Products</h1>
              <p className="text-sm text-gray-500 mt-1">{displayedProducts.length} total</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => navigate('/products/new')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                New Product
              </button>
              <Link 
                to="/" 
                className="px-4 py-2 text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                ← Back
              </Link>
            </div>
          </div>
          
          <div className="relative max-w-md">
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 mb-4">No products yet</p>
            <button 
              onClick={() => navigate('/products/new')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg"
            >
              Add Product
            </button>
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 mb-4">No results found</p>
            <button 
              onClick={() => setSearchTerm('')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {displayedProducts.map(product => (
              <div 
                key={product.id}
                className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Image */}
                <div 
                  onClick={() => navigate(`/products/${product.id}`)}
                  className="aspect-square bg-gray-50 cursor-pointer"
                >
                  <img 
                    src={product.image} 
                    alt={product.title}
                    className="w-full h-full object-contain p-4"
                  />
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="text-sm font-medium text-gray-900 mb-2 line-clamp-2 h-10">
                    {product.title}
                  </h3>
                  
                  <p className="text-lg font-semibold text-gray-900 mb-3">
                    ${product.price}
                  </p>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/products/${product.id}/edit`)}
                      className="flex-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-md transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleteId(product.id)}
                      className="px-3 py-2 border border-gray-200 hover:border-red-300 hover:bg-red-50 text-gray-600 hover:text-red-600 rounded-md transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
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
              Delete Product?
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

export default Products