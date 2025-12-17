import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const featured = searchParams.get('featured')
    const limit = searchParams.get('limit')
    const page = searchParams.get('page') || '1'
    const search = searchParams.get('search')

    const skip = (parseInt(page) - 1) * (limit ? parseInt(limit) : 10)

    const where: any = {
      isActive: true
    }

    if (category) {
      where.category = {
        slug: category
      }
    }

    if (featured === 'true') {
      where.isFeatured = true
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    }

    const products = await db.product.findMany({
      where,
      include: {
        category: true,
        images: {
          orderBy: { position: 'asc' }
        },
        variants: {
          where: { isActive: true }
        },
        reviews: {
          where: { isActive: true },
          take: 5
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit ? parseInt(limit) : undefined
    })

    const total = await db.product.count({ where })

    const productsWithRating = products.map(product => {
      const avgRating = product.reviews.length > 0 
        ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length 
        : 0

      return {
        ...product,
        avgRating: Math.round(avgRating * 10) / 10,
        totalReviews: product.reviews.length,
        totalSold: 0
      }
    })

    return NextResponse.json({
      success: true,
      data: productsWithRating,
      pagination: {
        page: parseInt(page),
        limit: limit ? parseInt(limit) : 10,
        total,
        pages: Math.ceil(total / (limit ? parseInt(limit) : 10))
      }
    })
  } catch (error) {
    console.error('Error fetching products:', error)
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
      name,
      slug,
      description,
      price,
      priceDiscount,
      weight,
      categoryId,
      isFeatured,
      images,
      variants
    } = body

    // Check if slug already exists
    const existingProduct = await db.product.findUnique({
      where: { slug }
    })

    if (existingProduct) {
      return NextResponse.json(
        { success: false, error: 'Product with this slug already exists' },
        { status: 400 }
      )
    }

    const product = await db.product.create({
      data: {
        name,
        slug,
        description,
        price,
        priceDiscount,
        weight,
        categoryId,
        isFeatured: isFeatured || false,
        images: {
          create: images?.map((img: any, index: number) => ({
            url: img.url,
            alt: img.alt,
            position: index
          })) || []
        },
        variants: {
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
    console.error('Error creating product:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}