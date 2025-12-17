import { NextRequest, NextResponse } from 'next/server'

// Mock data untuk ongkir (dalam aplikasi nyata, ini akan menggunakan API RajaOngkir)
const mockShippingCosts = {
  'Jakarta': {
    'JNE': {
      'REG': 15000,
      'YES': 25000,
      'OKE': 10000
    },
    'J&T': {
      'EZ': 14000,
      'SD': 20000
    },
    'SiCepat': {
      'REG': 16000,
      'BEST': 22000
    },
    'POS': {
      'REG': 12000,
      'EXPRESS': 18000
    }
  },
  'Bandung': {
    'JNE': {
      'REG': 18000,
      'YES': 28000,
      'OKE': 13000
    },
    'J&T': {
      'EZ': 17000,
      'SD': 23000
    },
    'SiCepat': {
      'REG': 19000,
      'BEST': 25000
    },
    'POS': {
      'REG': 15000,
      'EXPRESS': 21000
    }
  },
  'Surabaya': {
    'JNE': {
      'REG': 20000,
      'YES': 30000,
      'OKE': 15000
    },
    'J&T': {
      'EZ': 19000,
      'SD': 25000
    },
    'SiCepat': {
      'REG': 21000,
      'BEST': 27000
    },
    'POS': {
      'REG': 17000,
      'EXPRESS': 23000
    }
  },
  'Yogyakarta': {
    'JNE': {
      'REG': 19000,
      'YES': 29000,
      'OKE': 14000
    },
    'J&T': {
      'EZ': 18000,
      'SD': 24000
    },
    'SiCepat': {
      'REG': 20000,
      'BEST': 26000
    },
    'POS': {
      'REG': 16000,
      'EXPRESS': 22000
    }
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const destination = searchParams.get('destination')
    const weight = searchParams.get('weight')
    const origin = searchParams.get('origin') || 'Jakarta'

    if (!destination || !weight) {
      return NextResponse.json(
        { success: false, error: 'Destination and weight are required' },
        { status: 400 }
      )
    }

    const weightInKg = parseInt(weight) / 1000 // Convert from grams to kg

    // Get shipping costs for destination
    const cityCosts = mockShippingCosts[destination as keyof typeof mockShippingCosts]
    
    if (!cityCosts) {
      return NextResponse.json(
        { success: false, error: 'Destination not supported' },
        { status: 400 }
      )
    }

    // Calculate costs based on weight
    const results = []
    
    for (const [courier, services] of Object.entries(cityCosts)) {
      for (const [service, baseCost] of Object.entries(services)) {
        const cost = Math.ceil(baseCost * weightInKg)
        
        let serviceName = service
        let description = ''
        
        // Service descriptions
        if (courier === 'JNE') {
          switch (service) {
            case 'REG':
              serviceName = 'Layanan Reguler'
              description = 'Estimasi 2-3 hari'
              break
            case 'YES':
              serviceName = 'Yakin Esok Sampai'
              description = 'Estimasi 1 hari'
              break
            case 'OKE':
              serviceName = 'Ongkir Kirim Ekonomis'
              description = 'Estimasi 4-5 hari'
              break
          }
        } else if (courier === 'J&T') {
          switch (service) {
            case 'EZ':
              serviceName = 'J&T EZ'
              description = 'Estimasi 2-3 hari'
              break
            case 'SD':
              serviceName = 'J&T Same Day'
              description = 'Estimasi 1 hari'
              break
          }
        } else if (courier === 'SiCepat') {
          switch (service) {
            case 'REG':
              serviceName = 'SiCepat Reguler'
              description = 'Estimasi 2-3 hari'
              break
            case 'BEST':
              serviceName = 'SiCepat Best'
              description = 'Estimasi 1 hari'
              break
          }
        } else if (courier === 'POS') {
          switch (service) {
            case 'REG':
              serviceName = 'POS Reguler'
              description = 'Estimasi 3-4 hari'
              break
            case 'EXPRESS':
              serviceName = 'POS Express'
              description = 'Estimasi 1-2 hari'
              break
          }
        }
        
        results.push({
          courier,
          service,
          serviceName,
          description,
          cost,
          etd: description
        })
      }
    }

    // Sort by cost (lowest first)
    results.sort((a, b) => a.cost - b.cost)

    return NextResponse.json({
      success: true,
      data: {
        origin,
        destination,
        weight: weightInKg,
        results
      }
    })
  } catch (error) {
    console.error('Error calculating shipping cost:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { destination, weight, origin = 'Jakarta' } = body

    if (!destination || !weight) {
      return NextResponse.json(
        { success: false, error: 'Destination and weight are required' },
        { status: 400 }
      )
    }

    // This would integrate with RajaOngkir API in production
    // For now, we'll use the mock data
    
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/shipping?destination=${encodeURIComponent(destination)}&weight=${weight}&origin=${encodeURIComponent(origin)}`)
    
    if (!response.ok) {
      throw new Error('Failed to calculate shipping cost')
    }
    
    const data = await response.json()
    
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error calculating shipping cost:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}