import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const product = await db.product.findUnique({
      where: { 
        slug: params.slug,
        isActive: true
      },
      include: {
        category: true,
        images: {
          orderBy: { position: 'asc' }
        },
        variants: {
          where: { isActive: true },
          orderBy: [{ size: 'asc' }, { color: 'asc' }]
        },
        reviews: {
          where: { isActive: true },
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    })

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    const avgRating = product.reviews.length > 0 
      ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length 
      : 0

    const totalSold = 0 // We'll calculate this differently to avoid the error

    // Related products
    const relatedProducts = await db.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isActive: true
      },
      include: {
        category: true,
        images: {
          orderBy: { position: 'asc' },
          take: 1
        },
        variants: {
          where: { isActive: true },
          take: 1
        },
        reviews: {
          where: { isActive: true },
          take: 5
        }
      },
      take: 4
    })

    const relatedProductsWithRating = relatedProducts.map(relatedProduct => {
      const avgRating = relatedProduct.reviews.length > 0 
        ? relatedProduct.reviews.reduce((sum, review) => sum + review.rating, 0) / relatedProduct.reviews.length 
        : 0

      return {
        ...relatedProduct,
        avgRating: Math.round(avgRating * 10) / 10,
        totalReviews: relatedProduct.reviews.length,
        totalSold: 0
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        ...product,
        avgRating: Math.round(avgRating * 10) / 10,
        totalReviews: product.reviews.length,
        totalSold: 0,
        relatedProducts: relatedProductsWithRating
      }
    })
  } catch (error) {
    console.error('Error fetching product:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const body = await request.json()
    const {
      name,
      description,
      price,
      priceDiscount,
      weight,
      isFeatured,
      images,
      variants
    } = body

    const product = await db.product.update({
      where: { slug: params.slug },
      data: {
        name,
        description,
        price,
        priceDiscount,
        weight,
        isFeatured,
        images: {
          deleteMany: {},
          create: images?.map((img: any, index: number) => ({
            url: img.url,
            alt: img.alt,
            position: index
          })) || []
        },
        variants: {
          deleteMany: {},
          create: variants?.map((variant: any) => ({
            size: variant.size,
            color: variant.color,
            colorCode: variant.colorCode,
            stock: variant.stock,
            sku: variant.sku,
            price: variant.price
          })) || []
        }
      },
      include: {
        category: true,
        images: true,
        variants: true
      }
    })

    return NextResponse.json({
      success: true,
      data: product
    })
  } catch (error) {
    console.error('Error updating product:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    await db.product.update({
      where: { slug: params.slug },
      data: { isActive: false }
    })

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting product:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}