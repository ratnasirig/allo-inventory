import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const ReserveSchema = z.object({
  productId: z.string(),
  warehouseId: z.string(),
  quantity: z.number().int().positive(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { productId, warehouseId, quantity } = ReserveSchema.parse(body)

    // Check available stock
    const stock = await prisma.stock.findUnique({
      where: {
        productId_warehouseId: { productId, warehouseId },
      },
    })

    if (!stock) {
      return NextResponse.json(
        { error: 'Product not found in this warehouse' },
        { status: 404 }
      )
    }

    const available = stock.total - stock.reserved

    if (available < quantity) {
      return NextResponse.json(
        { error: `Not enough stock. Only ${available} units available.` },
        { status: 409 }
      )
    }

    // Set expiry 10 minutes from now
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

    // Create reservation and update stock atomically
    const [reservation] = await prisma.$transaction([
      prisma.reservation.create({
        data: {
          productId,
          warehouseId,
          quantity,
          status: 'pending',
          expiresAt,
        },
        include: {
          product: true,
          warehouse: true,
        },
      }),
      prisma.stock.update({
        where: {
          productId_warehouseId: { productId, warehouseId },
        },
        data: {
          reserved: { increment: quantity },
        },
      }),
    ])

    return NextResponse.json(reservation, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data' },
        { status: 400 }
      )
    }
    console.error('Reservation error:', error)
    return NextResponse.json(
      { error: 'Failed to create reservation' },
      { status: 500 }
    )
  }
}