import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit')
    const active = searchParams.get('active')

    const where: any = {}
    
    if (active === 'true') {
      where.isActive = true
    }

    const banners = await db.banner.findMany({
      where,
      orderBy: { position: 'asc' },
      take: limit ? parseInt(limit) : undefined
    })

    return NextResponse.json({
      success: true,
      data: banners
    })
  } catch (error) {
    console.error('Error fetching banners:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, subtitle, image, link, position } = body

    if (!title || !image) {
      return NextResponse.json(
        { success: false, error: 'Title and image are required' },
        { status: 400 }
      )
    }

    const banner = await db.banner.create({
      data: {
        title,
        subtitle,
        image,
        link,
        position: position || 0
      }
    })

    return NextResponse.json({
      success: true,
      data: banner,
      message: 'Banner created successfully'
    })
  } catch (error) {
    console.error('Error creating banner:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}