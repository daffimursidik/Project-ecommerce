import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api, { createProduct, updateProduct, getProduct as fetchProduct } from '../services/api'

const ProductForm = () => {
  const { id } = useParams()
  const [product, setProduct] = useState({ title: '', price: '', description: '', image: '', category: '' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const load = async () => {
      if (!id) return
      try {
        setLoading(true)
        const res = await fetchProduct(id)
        setProduct(res.data)
      } catch (err) { console.error(err) }
      finally { setLoading(false) }
    }
    load()
  }, [id])

  const handleChange = (e) => setProduct(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!product.title || !product.price) {
      alert('Title and Price are required')
      return
    }
    try {
      if (id) {
        if (String(id).startsWith('local-')) {
          const localAdded = JSON.parse(localStorage.getItem('local_added_products') || '[]')
          const updated = localAdded.map(p => String(p.id) === String(id) ? { ...p, ...product, price: Number(product.price) } : p)
          localStorage.setItem('local_added_products', JSON.stringify(updated))
        } else {
          const localUpdated = JSON.parse(localStorage.getItem('local_updated_products') || '{}')
          localUpdated[String(id)] = { ...product, price: Number(product.price) }
          localStorage.setItem('local_updated_products', JSON.stringify(localUpdated))
          await updateProduct(id, { ...product, price: Number(product.price) })
        }
      } else {
        const res = await createProduct({ ...product, price: Number(product.price) })
        const created = (res && res.data) ? res.data : null

        // Always save to localStorage since fakestoreapi doesn't persist POST data
        const localItem = { ...product, price: Number(product.price) }
        localItem.id = created && created.id ? String(created.id) : `local-${Date.now()}`
        const localAdded = JSON.parse(localStorage.getItem('local_added_products') || '[]')
        localAdded.unshift(localItem)
        localStorage.setItem('local_added_products', JSON.stringify(localAdded))
      }
      alert('Saved product successfully')
      navigate('/products')
    } catch (err) { 
      alert(err?.response?.data?.message || 'Failed to save product. Please try again.')
      console.error(err) 
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-3xl mx-auto px-6 py-5">
          <h1 className="text-2xl font-semibold text-gray-900">
            {id ? 'Edit Product' : 'New Product'}
          </h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Title <span className="text-red-600">*</span>
                </label>
                <input 
                  name="title" 
                  value={product.title} 
                  onChange={handleChange} 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  placeholder="Product name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Price <span className="text-red-600">*</span>
                </label>
                <input 
                  name="price" 
                  value={product.price} 
                  onChange={handleChange} 
                  type="number" 
                  step="0.01" 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Category
                </label>
                <input 
                  name="category" 
                  value={product.category} 
                  onChange={handleChange} 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  placeholder="e.g. Electronics, Fashion"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Image URL
                </label>
                <input 
                  name="image" 
                  value={product.image} 
                  onChange={handleChange} 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  placeholder="https://..."
                />
                {product.image && (
                  <div className="mt-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-xs text-gray-500 mb-2">Preview:</p>
                    <img 
                      src={product.image} 
                      alt="Preview" 
                      className="w-32 h-32 object-contain border border-gray-200 rounded"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Description
                </label>
                <textarea 
                  name="description" 
                  value={product.description} 
                  onChange={handleChange} 
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm resize-none"
                  rows={4}
                  placeholder="Describe your product..."
                />
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button 
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  {id ? 'Update Product' : 'Create Product'}
                </button>
                <button 
                  type="button" 
                  onClick={() => navigate('/products')}
                  className="px-5 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductForm