import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('sessionId')

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: 'Session ID is required' },
        { status: 400 }
      )
    }

    let cart = await db.cart.findUnique({
      where: { sessionId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: { position: 'asc' },
                  take: 1
                }
              }
            },
            variant: true
          }
        }
      }
    })

    if (!cart) {
      cart = await db.cart.create({
        data: { sessionId },
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: {
                    orderBy: { position: 'asc' },
                    take: 1
                  }
                }
              },
              variant: true
            }
          }
        }
      })
    }

    const subtotal = cart.items.reduce((sum, item) => {
      const price = item.variant.price || item.product.price
      return sum + (price * item.quantity)
    }, 0)

    const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0)

    return NextResponse.json({
      success: true,
      data: {
        ...cart,
        subtotal,
        totalItems
      }
    })
  } catch (error) {
    console.error('Error fetching cart:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sessionId, variantId, quantity } = body

    if (!sessionId || !variantId || !quantity) {
      return NextResponse.json(
        { success: false, error: 'Session ID, variant ID, and quantity are required' },
        { status: 400 }
      )
    }

    // Check if variant exists and has enough stock
    const variant = await db.productVariant.findUnique({
      where: { id: variantId },
      include: { product: true }
    })

    if (!variant || !variant.isActive) {
      return NextResponse.json(
        { success: false, error: 'Product variant not found' },
        { status: 404 }
      )
    }

    if (variant.stock < quantity) {
      return NextResponse.json(
        { success: false, error: 'Insufficient stock' },
        { status: 400 }
      )
    }

    let cart = await db.cart.findUnique({
      where: { sessionId }
    })

    if (!cart) {
      cart = await db.cart.create({
        data: { sessionId }
      })
    }

    // Check if item already exists in cart
    const existingItem = await db.cartItem.findUnique({
      where: {
        cartId_variantId: {
          cartId: cart.id,
          variantId: variantId
        }
      }
    })

    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + quantity
      if (variant.stock < newQuantity) {
        return NextResponse.json(
          { success: false, error: 'Insufficient stock' },
          { status: 400 }
        )
      }

      await db.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity }
      })
    } else {
      // Add new item
      await db.cartItem.create({
        data: {
          cartId: cart.id,
          productId: variant.productId,
          variantId: variantId,
          quantity: quantity
        }
      })
    }

    // Return updated cart
    const updatedCart = await db.cart.findUnique({
      where: { sessionId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: { position: 'asc' },
                  take: 1
                }
              }
            },
            variant: true
          }
        }
      }
    })

    const subtotal = updatedCart?.items.reduce((sum, item) => {
      const price = item.variant.price || item.product.price
      return sum + (price * item.quantity)
    }, 0) || 0

    const totalItems = updatedCart?.items.reduce((sum, item) => sum + item.quantity, 0) || 0

    return NextResponse.json({
      success: true,
      data: {
        ...updatedCart,
        subtotal,
        totalItems
      }
    })
  } catch (error) {
    console.error('Error adding to cart:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { sessionId, itemId, quantity } = body

    if (!sessionId || !itemId || !quantity) {
      return NextResponse.json(
        { success: false, error: 'Session ID, item ID, and quantity are required' },
        { status: 400 }
      )
    }

    if (quantity <= 0) {
      // Remove item if quantity is 0 or less
      await db.cartItem.delete({
        where: { id: itemId }
      })
    } else {
      // Check stock
      const cartItem = await db.cartItem.findUnique({
        where: { id: itemId },
        include: { variant: true }
      })

      if (!cartItem) {
        return NextResponse.json(
          { success: false, error: 'Cart item not found' },
          { status: 404 }
        )
      }

      if (cartItem.variant.stock < quantity) {
        return NextResponse.json(
          { success: false, error: 'Insufficient stock' },
          { status: 400 }
        )
      }

      await db.cartItem.update({
        where: { id: itemId },
        data: { quantity }
      })
    }

    // Return updated cart
    const updatedCart = await db.cart.findUnique({
      where: { sessionId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: {
                  orderBy: { position: 'asc' },
                  take: 1
                }
              }
            },
            variant: true
          }
        }
      }
    })

    const subtotal = updatedCart?.items.reduce((sum, item) => {
      const price = item.variant.price || item.product.price
      return sum + (price * item.quantity)
    }, 0) || 0

    const totalItems = updatedCart?.items.reduce((sum, item) => sum + item.quantity, 0) || 0

    return NextResponse.json({
      success: true,
      data: {
        ...updatedCart,
        subtotal,
        totalItems
      }
    })
  } catch (error) {
    console.error('Error updating cart:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('sessionId')
    const itemId = searchParams.get('itemId')

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: 'Session ID is required' },
        { status: 400 }
      )
    }

    if (itemId) {
      // Remove specific item
      await db.cartItem.delete({
        where: { id: itemId }
      })
    } else {
      // Clear entire cart
      await db.cart.delete({
        where: { sessionId }
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Cart updated successfully'
    })
  } catch (error) {
    console.error('Error deleting from cart:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}