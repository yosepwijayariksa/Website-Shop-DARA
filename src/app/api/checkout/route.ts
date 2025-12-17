import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      sessionId,
      customerName,
      customerEmail,
      customerPhone,
      customerAddress,
      customerCity,
      customerProvince,
      customerPostalCode,
      courier,
      courierService,
      shippingCost,
      notes
    } = body

    if (!sessionId || !customerName || !customerPhone || !customerAddress || !customerCity || !customerProvince) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Get cart items
    const cart = await db.cart.findUnique({
      where: { sessionId },
      include: {
        items: {
          include: {
            product: true,
            variant: true
          }
        }
      }
    })

    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cart is empty' },
        { status: 400 }
      )
    }

    // Check stock availability
    for (const item of cart.items) {
      if (item.variant.stock < item.quantity) {
        return NextResponse.json(
          { success: false, error: `Insufficient stock for ${item.product.name} - ${item.variant.size}/${item.variant.color}` },
          { status: 400 }
        )
      }
    }

    // Calculate subtotal
    const subtotal = cart.items.reduce((sum, item) => {
      const price = item.variant.price || item.product.price
      return sum + (price * item.quantity)
    }, 0)

    const total = subtotal + shippingCost

    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

    // Create order
    const order = await db.order.create({
      data: {
        invoiceNumber,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        subtotal,
        shippingCost,
        total,
        customerName,
        customerEmail,
        customerPhone,
        customerAddress,
        customerCity,
        customerProvince,
        customerPostalCode,
        courier,
        courierService,
        notes,
        items: {
          create: cart.items.map(item => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
            price: item.variant.price || item.product.price
          }))
        }
      },
      include: {
        items: {
          include: {
            product: true,
            variant: true
          }
        }
      }
    })

    // Update stock
    for (const item of cart.items) {
      await db.productVariant.update({
        where: { id: item.variantId },
        data: {
          stock: {
            decrement: item.quantity
          }
        }
      })
    }

    // Clear cart
    await db.cart.delete({
      where: { sessionId }
    })

    return NextResponse.json({
      success: true,
      data: {
        order,
        message: 'Order created successfully'
      }
    })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}