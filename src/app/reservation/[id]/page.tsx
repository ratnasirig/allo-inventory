'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'

type Reservation = {
  id: string
  status: string
  expiresAt: string
  quantity: number
  product: { name: string; description: string }
  warehouse: { name: string; location: string }
}

export default function ReservationPage() {
  const params = useParams()
  const id = params.id as string
  const [reservation, setReservation] = useState<Reservation | null>(null)
  const [timeLeft, setTimeLeft] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const router = useRouter()

  const fetchReservation = useCallback(async () => {
    try {
      const res = await fetch(`/api/reservations/${id}`)
      if (res.ok) {
        const data = await res.json()
        setReservation(data)
        const expires = new Date(data.expiresAt).getTime()
        const now = Date.now()
        setTimeLeft(Math.max(0, Math.floor((expires - now) / 1000)))
      }
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchReservation()
  }, [fetchReservation])

  useEffect(() => {
    if (timeLeft <= 0) return
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timer); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [timeLeft])

  async function handleConfirm() {
    setActionLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/reservations/${id}/confirm`, {
        method: 'POST',
      })
      const data = await res.json()
      if (res.status === 410) {
        setError('Reservation has expired!')
        return
      }
      if (!res.ok) {
        setError(data.error || 'Failed to confirm')
        return
      }
      setMessage('✅ Purchase confirmed! Thank you!')
      setReservation(data)
    } finally {
      setActionLoading(false)
    }
  }

  async function handleCancel() {
    setActionLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/reservations/${id}/release`, {
        method: 'POST',
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to cancel')
        return
      }
      setMessage('Reservation cancelled.')
      setReservation(data)
    } finally {
      setActionLoading(false)
    }
  }

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Loading...</p>
    </div>
  )

  if (!reservation) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-red-500">Reservation not found</p>
    </div>
  )

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-xl mx-auto px-4 py-10">
        <button onClick={() => router.push('/')}
          className="text-blue-600 text-sm mb-6 hover:underline">
          ← Back to Products
        </button>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Reservation Details
          </h1>
          <p className="text-xs text-gray-400 mb-6">ID: {reservation.id}</p>
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <h2 className="font-semibold text-gray-800 text-lg">
              {reservation.product.name}
            </h2>
            <p className="text-gray-500 text-sm">
              {reservation.product.description}
            </p>
            <p className="text-sm mt-2 text-gray-600">
              📦 {reservation.warehouse.name} — {reservation.warehouse.location}
            </p>
            <p className="text-sm text-gray-600">
              Quantity: {reservation.quantity}
            </p>
          </div>
          {reservation.status === 'pending' && timeLeft > 0 && (
            <div className="text-center mb-6">
              <p className="text-gray-500 text-sm mb-1">Time remaining</p>
              <p className={`text-4xl font-bold ${
                timeLeft < 60 ? 'text-red-500' : 'text-blue-600'
              }`}>
                {String(minutes).padStart(2, '0')}:
                {String(seconds).padStart(2, '0')}
              </p>
            </div>
          )}
          {reservation.status === 'confirmed' && (
            <div className="bg-green-50 text-green-600 text-center py-3 rounded-xl mb-6 font-semibold">
              ✅ Purchase Confirmed!
            </div>
          )}
          {reservation.status === 'released' && (
            <div className="bg-gray-100 text-gray-500 text-center py-3 rounded-xl mb-6">
              Reservation Released
            </div>
          )}
          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl mb-4 text-sm">
              ⚠️ {error}
            </div>
          )}
          {message && (
            <div className="bg-green-50 text-green-700 px-4 py-3 rounded-xl mb-4 text-sm">
              {message}
            </div>
          )}
          {reservation.status === 'pending' && timeLeft > 0 && (
            <div className="flex gap-3">
              <button onClick={handleConfirm} disabled={actionLoading}
                className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50">
                {actionLoading ? 'Processing...' : '✓ Confirm Purchase'}
              </button>
              <button onClick={handleCancel} disabled={actionLoading}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-200 disabled:opacity-50">
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}