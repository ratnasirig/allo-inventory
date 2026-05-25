import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const reservation = await prisma.reservation.findUnique({
      where: { id },
    })

    if (!reservation) {
      return NextResponse.json(
        { error: 'Reservation not found' },
        { status: 404 }
      )
    }

    if (reservation.status !== 'pending') {
      return NextResponse.json(
        { error: `Reservation is already ${reservation.status}` },
        { status: 400 }
      )
    }

    const released = await prisma.reservation.update({
      where: { id },
      data: { status: 'released' },
      include: { product: true, warehouse: true },
    })

    await prisma.stock.update({
      where: {
        productId_warehouseId: {
          productId: reservation.productId,
          warehouseId: reservation.warehouseId,
        },
      },
      data: {
        reserved: { decrement: reservation.quantity },
      },
    })

    return NextResponse.json(released)
  } catch (error) {
    console.error('Release error:', error)
    return NextResponse.json(
      { error: 'Failed to release reservation' },
      { status: 500 }
    )
  }
}