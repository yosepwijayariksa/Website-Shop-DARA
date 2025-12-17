const { PrismaClient } = require('@prisma/client')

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
  await prisma.bankAccount.createMany({
    data: [
      {
        bankName: 'BCA',
        accountName: 'PT Kaos DARA Indonesia',
        accountNumber: '1234567890'
      },
      {
        bankName: 'BRI',
        accountName: 'PT Kaos DARA Indonesia',
        accountNumber: '0987654321'
      },
      {
        bankName: 'Mandiri',
        accountName: 'PT Kaos DARA Indonesia',
        accountNumber: '1122334455'
      }
    ]
  })

  // Create products
  const classicProduct = await prisma.product.create({
    data: {
      name: 'Kaos DARA Classic',
      slug: 'kaos-dara-classic',
      description: 'Kaos classic dengan desain minimalis yang timeless. Terbuat dari 100% katun premium yang nyaman dipakai sehari-hari.',
      price: 149000,
      priceDiscount: 119000,
      weight: 200,
      categoryId: basicCategory.id,
      isFeatured: true,
      images: {
        create: [
          {
            url: '/images/products/dara-classic-black-1.svg',
            alt: 'Kaos DARA Classic - Hitam Depan',
            position: 0
          }
        ]
      },
      variants: {
        create: [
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
          }
        ]
      }
    }
  })

  const premiumProduct = await prisma.product.create({
    data: {
      name: 'Kaos DARA Premium',
      slug: 'kaos-dara-premium',
      description: 'Kaos premium dengan kualitas tertinggi. Menggunakan bahan katun organik pilihan.',
      price: 199000,
      weight: 220,
      categoryId: premiumCategory.id,
      isFeatured: true,
      images: {
        create: [
          {
            url: '/images/products/dara-premium-gray-1.svg',
            alt: 'Kaos DARA Premium - Abu-abu Depan',
            position: 0
          }
        ]
      },
      variants: {
        create: [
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
          }
        ]
      }
    }
  })

  const sportProduct = await prisma.product.create({
    data: {
      name: 'Kaos DARA Sport',
      slug: 'kaos-dARA-sport',
      description: 'Kaos sport yang dirancang khusus untuk aktivitas olahraga.',
      price: 179000,
      priceDiscount: 149000,
      weight: 180,
      categoryId: sportCategory.id,
      isFeatured: true,
      images: {
        create: [
          {
            url: '/images/products/dara-sport-black-1.svg',
            alt: 'Kaos DARA Sport - Hitam Depan',
            position: 0
          }
        ]
      },
      variants: {
        create: [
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
        image: '/images/products/banner-dara-1.svg',
        link: '/products',
        position: 0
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