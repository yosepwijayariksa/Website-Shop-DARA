'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ShoppingCart, Star, Filter, Grid, List } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'

interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  priceDiscount?: number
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
  }>
  category: {
    name: string
    slug: string
  }
  avgRating: number
  totalReviews: number
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [cartCount, setCartCount] = useState(0)
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    sortBy: 'newest'
  })
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // Fetch products
      const productsResponse = await fetch('/api/products')
      if (productsResponse.ok) {
        const productsData = await productsResponse.json()
        setProducts(productsData.data || [])
      }

      // Fetch categories
      const categoriesResponse = await fetch('/api/categories')
      if (categoriesResponse.ok) {
        const categoriesData = await categoriesResponse.json()
        setCategories(categoriesData.data || [])
      }

      // Get cart count
      const sessionId = localStorage.getItem('sessionId')
      if (sessionId) {
        const cartResponse = await fetch(`/api/cart?sessionId=${sessionId}`)
        if (cartResponse.ok) {
          const cartData = await cartResponse.json()
          setCartCount(cartData.data?.totalItems || 0)
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async (productId: number, variantId: string) => {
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
          variantId,
          quantity: 1
        })
      })
      
      if (response.ok) {
        setCartCount(prev => prev + 1)
      }
    } catch (error) {
      console.error('Error adding to cart:', error)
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

  const filteredProducts = products.filter(product => {
    if (filters.category && product.category.slug !== filters.category) {
      return false
    }
    if (filters.search && !product.name.toLowerCase().includes(filters.search.toLowerCase()) && 
        !product.description.toLowerCase().includes(filters.search.toLowerCase())) {
      return false
    }
    return true
  })

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (filters.sortBy) {
      case 'price-low':
        return (a.priceDiscount || a.price) - (b.priceDiscount || b.price)
      case 'price-high':
        return (b.priceDiscount || b.price) - (a.priceDiscount || a.price)
      case 'rating':
        return (b.avgRating || 0) - (a.avgRating || 0)
      case 'newest':
      default:
        return 0 // Keep original order
    }
  })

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

  return (
    <div className="min-h-screen bg-gray-50">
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

      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Semua Produk</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Koleksi lengkap kaos DARA dengan kualitas premium dan desain minimalis
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Search</label>
                <div className="relative">
                  <Filter className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Cari produk..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Kategori</label>
                <Select value={filters.category} onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Semua kategori</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.slug} value={category.slug}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Urutkan</label>
                <Select value={filters.sortBy} onValueChange={(value) => setFilters(prev => ({ ...prev, sortBy: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Urutkan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Terbaru</SelectItem>
                    <SelectItem value="price-low">Harga Terendah</SelectItem>
                    <SelectItem value="price-high">Harga Tertinggi</SelectItem>
                    <SelectItem value="rating">Rating Tertinggi</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <label className="block text-sm font-medium mb-2">Tampilan</label>
                <div className="flex gap-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products */}
        {sortedProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-4">
              <Filter className="h-16 w-16 mx-auto mb-4" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Tidak Ada Produk Ditemukan</h3>
            <p className="text-gray-600">
              Tidak ada produk yang sesuai dengan filter yang Anda pilih.
            </p>
            <Button 
              onClick={() => setFilters({ category: '', search: '', sortBy: 'newest' })}
              className="mt-4 bg-black text-white hover:bg-gray-800"
            >
              Reset Filter
            </Button>
          </div>
        ) : (
          <>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {sortedProducts.map((product) => (
                  <Card key={product.id} className="group hover:shadow-lg transition-shadow">
                    <CardContent className="p-0">
                      <div className="relative overflow-hidden">
                        <img
                          src={product.images[0]?.url || '/api/placeholder/300/300'}
                          alt={product.images[0]?.alt}
                          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {product.priceDiscount && (
                          <Badge className="absolute top-2 left-2 bg-red-500">
                            -{Math.round((1 - product.priceDiscount / product.price) * 100)}%
                          </Badge>
                        )}
                      </div>
                      <div className="p-4">
                        <Badge variant="secondary" className="mb-2">{product.category.name}</Badge>
                        <h3 className="font-semibold mb-2">{product.name}</h3>
                        <div className="flex items-center mb-2">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < Math.floor(product.avgRating || 0)
                                    ? 'text-yellow-400 fill-current'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-600 ml-2">({product.avgRating || 0})</span>
                        </div>
                        <div className="mb-3">
                          {product.priceDiscount ? (
                            <div className="flex items-center space-x-2">
                              <span className="text-lg font-bold text-red-600">
                                {formatPrice(product.priceDiscount)}
                              </span>
                              <span className="text-sm text-gray-500 line-through">
                                {formatPrice(product.price)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-lg font-bold">{formatPrice(product.price)}</span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Link href={`/products/${product.slug}`}>
                            <Button variant="outline" className="flex-1">
                              Lihat Detail
                            </Button>
                          </Link>
                          <Button 
                            onClick={() => addToCart(product.id, product.variants[0]?.id)}
                            className="flex-1 bg-black text-white hover:bg-gray-800"
                            disabled={!product.variants[0]?.stock}
                          >
                            <ShoppingCart className="h-4 w-4 mr-2" />
                            {product.variants[0]?.stock ? 'Tambah' : 'Habis'}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {sortedProducts.map((product) => (
                  <Card key={product.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex gap-6">
                        <div className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          <img
                            src={product.images[0]?.url || '/api/placeholder/150/150'}
                            alt={product.images[0]?.alt}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <Badge variant="secondary" className="mb-2">{product.category.name}</Badge>
                              <h3 className="font-semibold text-lg">{product.name}</h3>
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < Math.floor(product.avgRating || 0)
                                        ? 'text-yellow-400 fill-current'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                                <span className="text-sm text-gray-600 ml-2">({product.avgRating || 0})</span>
                              </div>
                            </div>
                            <div className="text-right">
                              {product.priceDiscount ? (
                                <div>
                                  <div className="text-lg font-bold text-red-600">
                                    {formatPrice(product.priceDiscount)}
                                  </div>
                                  <div className="text-sm text-gray-500 line-through">
                                    {formatPrice(product.price)}
                                  </div>
                                </div>
                              ) : (
                                <div className="text-lg font-bold">{formatPrice(product.price)}</div>
                              )}
                            </div>
                          </div>
                          <p className="text-gray-600 mb-4 line-clamp-2">{product.description}</p>
                          <div className="flex gap-2">
                            <Link href={`/products/${product.slug}`}>
                              <Button variant="outline" className="flex-1">
                                Lihat Detail
                              </Button>
                            </Link>
                            <Button 
                              onClick={() => addToCart(product.id, product.variants[0]?.id)}
                              className="flex-1 bg-black text-white hover:bg-gray-800"
                              disabled={!product.variants[0]?.stock}
                            >
                              <ShoppingCart className="h-4 w-4 mr-2" />
                              {product.variants[0]?.stock ? 'Tambah' : 'Habis'}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}