'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type Stock = {
  warehouseId: string
  warehouseName: string
  location: string
  total: number
  reserved: number
  available: number
}

type Product = {
  id: string
  name: string
  description: string
  stock: Stock[]
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [reserving, setReserving] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    fetchProducts()
  }, [])

  async function fetchProducts() {
    try {
      const res = await fetch('/api/products')
      const data = await res.json()
      setProducts(data)
    } catch (err) {
      setError('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  async function handleReserve(productId: string, warehouseId: string) {
    setReserving(`${productId}-${warehouseId}`)
    setError(null)
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, warehouseId, quantity: 1 }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to reserve')
        return
      }
      router.push(`/reservation/${data.id}`)
    } catch (err) {
      setError('Something went wrong')
    } finally {
      setReserving(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading products...</p>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          🛒 Allo Inventory
        </h1>
        <p className="text-gray-500 mb-8">
          Reserve products before checkout — held for 10 minutes
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            ⚠️ {error}
          </div>
        )}

        <div className="grid gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
            >
              <h2 className="text-xl font-semibold text-gray-800 mb-1">
                {product.name}
              </h2>
              <p className="text-gray-500 text-sm mb-4">{product.description}</p>

              <div className="grid gap-3">
                {product.stock.map((s) => (
                  <div
                    key={s.warehouseId}
                    className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3"
                  >
                    <div>
                      <p className="font-medium text-gray-700">{s.warehouseName}</p>
                      <p className="text-xs text-gray-400">{s.location}</p>
                      <p className="text-sm mt-1">
                        <span
                          className={`font-semibold ${
                            s.available > 0 ? 'text-green-600' : 'text-red-500'
                          }`}
                        >
                          {s.available} available
                        </span>
                        <span className="text-gray-400 ml-2">
                          ({s.reserved} reserved)
                        </span>
                      </p>
                    </div>
                    <button
                      onClick={() => handleReserve(product.id, s.warehouseId)}
                      disabled={
                        s.available === 0 ||
                        reserving === `${product.id}-${s.warehouseId}`
                      }
                      className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
                        s.available === 0
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : reserving === `${product.id}-${s.warehouseId}`
                          ? 'bg-blue-100 text-blue-400 cursor-wait'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {reserving === `${product.id}-${s.warehouseId}`
                        ? 'Reserving...'
                        : s.available === 0
                        ? 'Out of Stock'
                        : 'Reserve'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}