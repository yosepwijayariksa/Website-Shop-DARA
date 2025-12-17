'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Link } from 'next/link'
import { ShoppingCart, Star, Truck, Shield, RefreshCw, ChevronLeft, ChevronRight, Plus, Minus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  priceDiscount?: number
  weight: number
  images: Array<{
    url: string
    alt: string
  }>
  variants: Array<{
    id: string
    size: string
    color: string
    colorCode: string
    stock: number
    sku: string
    price?: number
  }>
  category: {
    name: string
    slug: string
  }
  avgRating: number
  totalReviews: number
  relatedProducts: any[]
}

export default function ProductDetailPage() {
  const params = useParams()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState<string>('')
  const [quantity, setQuantity] = useState(1)
  const [addingToCart, setAddingToCart] = useState(false)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`/api/products/${params.slug}`)
        if (response.ok) {
          const data = await response.json()
          setProduct(data.data)
          // Select first variant by default
          if (data.data.variants.length > 0) {
            setSelectedVariant(data.data.variants[0].id)
          }
        }
      } catch (error) {
        console.error('Error fetching product:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [params.slug])

  const addToCart = async () => {
    if (!selectedVariant || !product) return

    setAddingToCart(true)
    try {
      const sessionId = localStorage.getItem('sessionId') || generateSessionId()
      localStorage.setItem('sessionId', sessionId)
      
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          variantId: selectedVariant,
          quantity
        })
      })
      
      if (response.ok) {
        alert('Produk berhasil ditambahkan ke keranjang!')
      } else {
        alert('Gagal menambahkan ke keranjang. Silakan coba lagi.')
      }
    } catch (error) {
      console.error('Error adding to cart:', error)
      alert('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setAddingToCart(false)
    }
  }

  const generateSessionId = () => {
    return 'session_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now()
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price)
  }

  const getCurrentVariant = () => {
    if (!product || !selectedVariant) return null
    return product.variants.find(v => v.id === selectedVariant)
  }

  const getCurrentPrice = () => {
    const variant = getCurrentVariant()
    if (!variant) return product?.price || 0
    return variant.price || product.priceDiscount || product.price
  }

  const getStockStatus = () => {
    const variant = getCurrentVariant()
    if (!variant) return { available: false, stock: 0 }
    
    return {
      available: variant.stock > 0,
      stock: variant.stock
    }
  }

  const nextImage = () => {
    if (!product) return
    setSelectedImage((prev) => (prev + 1) % product.images.length)
  }

  const prevImage = () => {
    if (!product) return
    setSelectedImage((prev) => (prev - 1 + product.images.length) % product.images.length)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Produk Tidak Ditemukan</h1>
          <p className="text-gray-600 mb-8">Maaf, produk yang Anda cari tidak tersedia.</p>
          <Link href="/">
            <Button className="bg-black text-white hover:bg-gray-800">
              Kembali ke Beranda
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const stockStatus = getStockStatus()
  const currentPrice = getCurrentPrice()

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link href="/" className="text-2xl font-bold text-gray-900">SHOP DARA</Link>
              <nav className="hidden md:flex space-x-6">
                <Link href="/" className="text-gray-700 hover:text-gray-900">Beranda</Link>
                <Link href="/products" className="text-gray-700 hover:text-gray-900">Produk</Link>
                <Link href="/shipping" className="text-gray-700 hover:text-gray-900">Ongkir</Link>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/cart" className="relative">
                <Button variant="ghost" size="icon">
                  <ShoppingCart className="h-5 w-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 py-4">
        <nav className="flex items-center space-x-2 text-sm text-gray-600">
          <Link href="/" className="hover:text-black">Beranda</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-black">Produk</Link>
          <span>/</span>
          <span className="text-black font-medium">{product.name}</span>
        </nav>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div>
            <div className="relative">
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={product.images[selectedImage]?.url}
                  alt={product.images[selectedImage]?.alt}
                  className="w-full h-full object-cover"
                />
              </div>
              
              {/* Image Navigation */}
              {product.images.length > 1 && (
                <div className="flex justify-between mt-4">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={prevImage}
                    className="rounded-full"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <div className="flex space-x-2">
                    {product.images.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`w-2 h-2 rounded-full transition-colors ${
                          index === selectedImage ? 'bg-black' : 'bg-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={nextImage}
                    className="rounded-full"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2 mt-4">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square bg-gray-100 rounded border-2 overflow-hidden transition-all ${
                      index === selectedImage ? 'border-black' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={image.alt}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div>
            {/* Category */}
            <Badge variant="secondary" className="mb-4">
              {product.category.name}
            </Badge>

            {/* Product Name */}
            <h1 className="text-3xl font-bold mb-4">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center mb-6">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.floor(product.avgRating || 0)
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="ml-2 text-gray-600">
                {product.avgRating?.toFixed(1) || '0'} ({product.totalReviews} ulasan)
              </span>
            </div>

            {/* Price */}
            <div className="mb-6">
              {product.priceDiscount ? (
                <div className="flex items-center space-x-3">
                  <span className="text-2xl font-bold text-red-600">
                    {formatPrice(product.priceDiscount)}
                  </span>
                  <span className="text-lg text-gray-500 line-through">
                    {formatPrice(product.price)}
                  </span>
                  <Badge className="bg-red-100 text-red-800">
                    -{Math.round((1 - product.priceDiscount / product.price) * 100)}%
                  </Badge>
                </div>
              ) : (
                <span className="text-2xl font-bold">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            {/* Variant Selection */}
            <div className="mb-6">
              <h3 className="font-semibold mb-3">Pilih Varian</h3>
              
              {/* Size Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Ukuran</label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <Button
                      key={variant.id}
                      variant={selectedVariant === variant.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedVariant(variant.id)}
                      disabled={variant.stock === 0}
                      className="min-w-[60px]"
                    >
                      {variant.size}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Color Selection */}
              {getCurrentVariant() && (
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Warna</label>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 rounded-full border-2 border-gray-300"
                      style={{ backgroundColor: getCurrentVariant()?.colorCode }}
                    />
                    <span className="text-sm">{getCurrentVariant()?.color}</span>
                  </div>
                </div>
              )}

              {/* Stock Status */}
              <div className="text-sm">
                {stockStatus.available ? (
                  <span className="text-green-600">
                    ✓ Tersedia ({stockStatus.stock} pcs)
                  </span>
                ) : (
                  <span className="text-red-600">
                    ✗ Stok Habis
                  </span>
                )}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Jumlah</label>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <div className="w-16 text-center font-medium">
                  {quantity}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={quantity >= (stockStatus.stock || 0)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <Button
              onClick={addToCart}
              disabled={!stockStatus.available || addingToCart}
              className="w-full bg-black text-white hover:bg-gray-800 mb-6"
            >
              {addingToCart ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Menambahkan...
                </div>
              ) : (
                <div className="flex items-center">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Tambah ke Keranjang
                </div>
              )}
            </Button>

            {/* Product Features */}
            <div className="border-t pt-6">
              <h3 className="font-semibold mb-4">Keunggulan Produk</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <Truck className="h-5 w-5 text-gray-600" />
                  <span className="text-sm">Pengiriman cepat</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-gray-600" />
                  <span className="text-sm">Kualitas terjamin</span>
                </div>
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-5 w-5 text-gray-600" />
                  <span className="text-sm">Retur 7 hari</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="border-t pt-6">
              <h3 className="font-semibold mb-4">Deskripsi Produk</h3>
              <p className="text-gray-600 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Product Info */}
            <div className="border-t pt-6">
              <h3 className="font-semibold mb-4">Informasi Produk</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Berat:</span>
                  <span className="font-medium"> {product.weight} gram</span>
                </div>
                <div>
                  <span className="text-gray-600">SKU:</span>
                  <span className="font-medium"> {getCurrentVariant()?.sku}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {product.relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold mb-8">Produk Terkait</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {product.relatedProducts.map((relatedProduct) => (
                <Card key={relatedProduct.id} className="group hover:shadow-lg transition-shadow">
                  <CardContent className="p-0">
                    <div className="relative overflow-hidden">
                      <img
                        src={relatedProduct.images?.[0]?.url || '/api/placeholder/300/300'}
                        alt={relatedProduct.name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {relatedProduct.priceDiscount && (
                        <Badge className="absolute top-2 left-2 bg-red-500">
                          -{Math.round((1 - relatedProduct.priceDiscount / relatedProduct.price) * 100)}%
                        </Badge>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold mb-2">{relatedProduct.name}</h3>
                      <div className="flex items-center mb-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < Math.floor(relatedProduct.avgRating || 0)
                                  ? 'text-yellow-400 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-600 ml-2">
                          ({relatedProduct.avgRating || 0})
                        </span>
                      </div>
                      <div className="mb-3">
                        {relatedProduct.priceDiscount ? (
                          <div className="flex items-center space-x-2">
                            <span className="text-lg font-bold text-red-600">
                              {formatPrice(relatedProduct.priceDiscount)}
                            </span>
                            <span className="text-sm text-gray-500 line-through">
                              {formatPrice(relatedProduct.price)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-lg font-bold">
                            {formatPrice(relatedProduct.price)}
                          </span>
                        )}
                      </div>
                      <Link href={`/products/${relatedProduct.slug}`}>
                        <Button className="w-full bg-black text-white hover:bg-gray-800">
                          Lihat Detail
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}