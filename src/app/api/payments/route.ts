import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get('orderId')

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: 'Order ID is required' },
        { status: 400 }
      )
    }

    const payments = await db.payment.findMany({
      where: { orderId },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({
      success: true,
      data: payments
    })
  } catch (error) {
    console.error('Error fetching payments:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      orderId,
      method,
      bankName,
      accountName,
      accountNumber,
      amount,
      proof,
      notes
    } = body

    if (!orderId || !method || !amount) {
      return NextResponse.json(
        { success: false, error: 'Order ID, method, and amount are required' },
        { status: 400 }
      )
    }

    // Check if order exists
    const order = await db.order.findUnique({
      where: { id: orderId }
    })

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      )
    }

    // Create payment record
    const payment = await db.payment.create({
      data: {
        orderId,
        method,
        bankName,
        accountName,
        accountNumber,
        amount,
        proof,
        notes,
        status: 'PENDING'
      }
    })

    // Update order payment status
    await db.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: 'PENDING',
        paymentMethod: method,
        paymentProof: proof
      }
    })

    return NextResponse.json({
      success: true,
      data: payment,
      message: 'Payment created successfully'
    })
  } catch (error) {
    console.error('Error creating payment:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}