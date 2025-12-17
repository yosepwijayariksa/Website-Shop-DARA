import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')

  // Create categories
  const basicCategory = await prisma.category.upsert({
    where: { slug: 'basic' },
    update: {},
    create: {
      name: 'Basic',
      slug: 'basic',
      description: 'Kaos basic dengan desain minimalis'
    }
  })

  const premiumCategory = await prisma.category.upsert({
    where: { slug: 'premium' },
    update: {},
    create: {
      name: 'Premium',
      slug: 'premium',
      description: 'Kaos premium dengan kualitas terbaik'
    }
  })

  const sportCategory = await prisma.category.upsert({
    where: { slug: 'sport' },
    update: {},
    create: {
      name: 'Sport',
      slug: 'sport',
      description: 'Kaos sport untuk aktivitas olahraga'
    }
  })

  // Create bank accounts
  await prisma.bankAccount.upsert({
    where: { accountNumber: '1234567890' },
    update: {},
    create: {
      bankName: 'BCA',
      accountName: 'PT Kaos DARA Indonesia',
      accountNumber: '1234567890'
    }
  })

  await prisma.bankAccount.upsert({
    where: { accountNumber: '0987654321' },
    update: {},
    create: {
      bankName: 'BRI',
      accountName: 'PT Kaos DARA Indonesia',
      accountNumber: '0987654321'
    }
  })

  await prisma.bankAccount.upsert({
    where: { accountNumber: '1122334455' },
    update: {},
    create: {
      bankName: 'Mandiri',
      accountName: 'PT Kaos DARA Indonesia',
      accountNumber: '1122334455'
    }
  })

  // Create products
  const classicProduct = await prisma.product.create({
    data: {
      name: 'Kaos DARA Classic',
      slug: 'kaos-dara-classic',
      description: 'Kaos classic dengan desain minimalis yang timeless. Terbuat dari 100% katun premium yang nyaman dipakai sehari-hari. Dengan jahitan rapi dan kualitas terjamin, kaos ini sempurna untuk gaya kasual yang elegan.',
      price: 149000,
      priceDiscount: 119000,
      weight: 200,
      categoryId: basicCategory.id,
      isFeatured: true,
      images: {
        create: [
          {
            url: '/api/placeholder/400/400',
            alt: 'Kaos DARA Classic - Depan',
            position: 0
          },
          {
            url: '/api/placeholder/400/400',
            alt: 'Kaos DARA Classic - Belakang',
            position: 1
          },
          {
            url: '/api/placeholder/400/400',
            alt: 'Kaos DARA Classic - Detail',
            position: 2
          }
        ]
      },
      variants: {
        create: [
          {
            size: 'S',
            color: 'Hitam',
            colorCode: '#000000',
            stock: 50,
            sku: 'DARA-CLASSIC-S-BLK'
          },
          {
            size: 'M',
            color: 'Hitam',
            colorCode: '#000000',
            stock: 75,
            sku: 'DARA-CLASSIC-M-BLK'
          },
          {
            size: 'L',
            color: 'Hitam',
            colorCode: '#000000',
            stock: 60,
            sku: 'DARA-CLASSIC-L-BLK'
          },
          {
            size: 'XL',
            color: 'Hitam',
            colorCode: '#000000',
            stock: 40,
            sku: 'DARA-CLASSIC-XL-BLK'
          },
          {
            size: 'S',
            color: 'Putih',
            colorCode: '#FFFFFF',
            stock: 45,
            sku: 'DARA-CLASSIC-S-WHT'
          },
          {
            size: 'M',
            color: 'Putih',
            colorCode: '#FFFFFF',
            stock: 70,
            sku: 'DARA-CLASSIC-M-WHT'
          },
          {
            size: 'L',
            color: 'Putih',
            colorCode: '#FFFFFF',
            stock: 55,
            sku: 'DARA-CLASSIC-L-WHT'
          },
          {
            size: 'XL',
            color: 'Putih',
            colorCode: '#FFFFFF',
            stock: 35,
            sku: 'DARA-CLASSIC-XL-WHT'
          }
        ]
      }
    }
  })

  const premiumProduct = await prisma.product.create({
    data: {
      name: 'Kaos DARA Premium',
      slug: 'kaos-dara-premium',
      description: 'Kaos premium dengan kualitas tertinggi. Menggunakan bahan katun organik pilihan dengan tekstur yang lembut dan breathable. Desain eksklusif dengan detail yang sempurna untuk Anda yang mengutamakan kualitas.',
      price: 199000,
      weight: 220,
      categoryId: premiumCategory.id,
      isFeatured: true,
      images: {
        create: [
          {
            url: '/api/placeholder/400/400',
            alt: 'Kaos DARA Premium - Depan',
            position: 0
          },
          {
            url: '/api/placeholder/400/400',
            alt: 'Kaos DARA Premium - Belakang',
            position: 1
          }
        ]
      },
      variants: {
        create: [
          {
            size: 'S',
            color: 'Abu-abu',
            colorCode: '#808080',
            stock: 30,
            sku: 'DARA-PREMIUM-S-GRY'
          },
          {
            size: 'M',
            color: 'Abu-abu',
            colorCode: '#808080',
            stock: 45,
            sku: 'DARA-PREMIUM-M-GRY'
          },
          {
            size: 'L',
            color: 'Abu-abu',
            colorCode: '#808080',
            stock: 40,
            sku: 'DARA-PREMIUM-L-GRY'
          },
          {
            size: 'XL',
            color: 'Abu-abu',
            colorCode: '#808080',
            stock: 25,
            sku: 'DARA-PREMIUM-XL-GRY'
          },
          {
            size: 'S',
            color: 'Navy',
            colorCode: '#000080',
            stock: 25,
            sku: 'DARA-PREMIUM-S-NVY'
          },
          {
            size: 'M',
            color: 'Navy',
            colorCode: '#000080',
            stock: 40,
            sku: 'DARA-PREMIUM-M-NVY'
          },
          {
            size: 'L',
            color: 'Navy',
            colorCode: '#000080',
            stock: 35,
            sku: 'DARA-PREMIUM-L-NVY'
          },
          {
            size: 'XL',
            color: 'Navy',
            colorCode: '#000080',
            stock: 20,
            sku: 'DARA-PREMIUM-XL-NVY'
          }
        ]
      }
    }
  })

  const sportProduct = await prisma.product.create({
    data: {
      name: 'Kaos DARA Sport',
      slug: 'kaos-dara-sport',
      description: 'Kaos sport yang dirancang khusus untuk aktivitas olahraga. Menggunakan bahan polyester-cotton blend yang cepat menyerap keringat dan cepat kering. Desain sporty dengan teknologi anti-bakteri.',
      price: 179000,
      priceDiscount: 149000,
      weight: 180,
      categoryId: sportCategory.id,
      isFeatured: true,
      images: {
        create: [
          {
            url: '/api/placeholder/400/400',
            alt: 'Kaos DARA Sport - Depan',
            position: 0
          },
          {
            url: '/api/placeholder/400/400',
            alt: 'Kaos DARA Sport - Samping',
            position: 1
          }
        ]
      },
      variants: {
        create: [
          {
            size: 'S',
            color: 'Hitam',
            colorCode: '#000000',
            stock: 40,
            sku: 'DARA-SPORT-S-BLK'
          },
          {
            size: 'M',
            color: 'Hitam',
            colorCode: '#000000',
            stock: 60,
            sku: 'DARA-SPORT-M-BLK'
          },
          {
            size: 'L',
            color: 'Hitam',
            colorCode: '#000000',
            stock: 50,
            sku: 'DARA-SPORT-L-BLK'
          },
          {
            size: 'XL',
            color: 'Hitam',
            colorCode: '#000000',
            stock: 30,
            sku: 'DARA-SPORT-XL-BLK'
          }
        ]
      }
    }
  })

  const minimalisProduct = await prisma.product.create({
    data: {
      name: 'Kaos DARA Minimalis',
      slug: 'kaos-dara-minimalis',
      description: 'Kaos dengan desain minimalis yang elegan. Tanpa logo atau detail yang berlebihan, sempurna untuk Anda yang menyukai kesederhanaan dengan sentuhan modern. Bahan katun combed premium yang nyaman.',
      price: 169000,
      weight: 190,
      categoryId: basicCategory.id,
      isFeatured: false,
      images: {
        create: [
          {
            url: '/api/placeholder/400/400',
            alt: 'Kaos DARA Minimalis - Depan',
            position: 0
          }
        ]
      },
      variants: {
        create: [
          {
            size: 'S',
            color: 'Putih',
            colorCode: '#FFFFFF',
            stock: 35,
            sku: 'DARA-MINIMALIS-S-WHT'
          },
          {
            size: 'M',
            color: 'Putih',
            colorCode: '#FFFFFF',
            stock: 50,
            sku: 'DARA-MINIMALIS-M-WHT'
          },
          {
            size: 'L',
            color: 'Putih',
            colorCode: '#FFFFFF',
            stock: 45,
            sku: 'DARA-MINIMALIS-L-WHT'
          },
          {
            size: 'XL',
            color: 'Putih',
            colorCode: '#FFFFFF',
            stock: 25,
            sku: 'DARA-MINIMALIS-XL-WHT'
          }
        ]
      }
    }
  })

  // Create banners
  await prisma.banner.createMany({
    data: [
      {
        title: 'Koleksi Terbaru DARA',
        subtitle: 'Minimalis & Premium',
        image: '/api/placeholder/1200/400',
        link: '/products',
        position: 0
      },
      {
        title: 'Diskon 20%',
        subtitle: 'Untuk Pembelian Pertama',
        image: '/api/placeholder/1200/400',
        link: '/products',
        position: 1
      }
    ]
  })

  // Create reviews
  await prisma.review.createMany({
    data: [
      {
        productId: classicProduct.id,
        name: 'Budi Santoso',
        email: 'budi@example.com',
        rating: 5,
        comment: 'Kualitas kaosnya sangat bagus, bahannya nyaman dipakai dan modelnya simpel tapi elegan. Recommended!'
      },
      {
        productId: classicProduct.id,
        name: 'Siti Nurhaliza',
        email: 'siti@example.com',
        rating: 5,
        comment: 'Saya suka sekali dengan desainnya yang minimalis. Pengiriman cepat dan packing rapi. Pasti order lagi!'
      },
      {
        productId: premiumProduct.id,
        name: 'Ahmad Fauzi',
        email: 'ahmad@example.com',
        rating: 4,
        comment: 'Harga sebanding dengan kualitas. Kaosnya awet dan tidak mudah melar setelah dicuci.'
      },
      {
        productId: sportProduct.id,
        name: 'Rina Wijaya',
        email: 'rina@example.com',
        rating: 5,
        comment: 'Perfect untuk olahraga! Bahannya adem dan cepat kering. Sudah beli 3 warna.'
      }
    ]
  })

  console.log('Seeding finished.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })