'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, ShoppingCart, Star, Truck, Shield, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

export default function Home() {
  const [currentBanner, setCurrentBanner] = useState(0)
  const [cartCount, setCartCount] = useState(0)
  const [banners, setBanners] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [testimonials, setTestimonials] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const nextBanner = () => {
    setCurrentBanner((prev) => (prev + 1) % banners.length)
  }

  const prevBanner = () => {
    setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length)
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

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch banners
        const bannersResponse = await fetch('/api/banners?active=true')
        const bannersData = await bannersResponse.json()
        setBanners(bannersData.data || [])

        // Fetch featured products
        const productsResponse = await fetch('/api/products?featured=true&limit=8')
        const productsData = await productsResponse.json()
        setProducts(productsData.data || [])

        // Fetch testimonials
        const testimonialsResponse = await fetch('/api/reviews?active=true&limit=6')
        const testimonialsData = await testimonialsResponse.json()
        setTestimonials(testimonialsData.data || [])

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

    fetchData()
  }, [])

  useEffect(() => {
    if (banners.length > 0) {
      const interval = setInterval(nextBanner, 5000)
      return () => clearInterval(interval)
    }
  }, [banners.length])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price)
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

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <h1 className="text-2xl font-bold text-gray-900">SHOP DARA</h1>
              <nav className="hidden md:flex space-x-6">
                <a href="#" className="text-gray-700 hover:text-gray-900">Beranda</a>
                <Link href="/products" className="text-gray-700 hover:text-gray-900">Produk</Link>
                <Link href="/shipping" className="text-gray-700 hover:text-gray-900">Ongkir</Link>
                <a href="#testimonials" className="text-gray-700 hover:text-gray-900">Testimoni</a>
                <a href="#contact" className="text-gray-700 hover:text-gray-900">Kontak</a>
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

      {/* Hero Section with Banner Slider */}
      <section className="relative overflow-hidden">
        <div className="relative h-[400px] md:h-[500px]">
          {banners.map((banner, index) => (
            <div
              key={banner.id}
              className={`absolute inset-0 transition-opacity duration-500 ${
                index === currentBanner ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <div className="relative h-full bg-gray-100">
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                  <div className="text-center text-white">
                    <h2 className="text-4xl md:text-6xl font-bold mb-4">{banner.title}</h2>
                    <p className="text-xl md:text-2xl mb-8">{banner.subtitle}</p>
                    <Button size="lg" className="bg-white text-black hover:bg-gray-100">
                      <Link href="/products" className="flex items-center">
                        Beli Sekarang
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {/* Banner Controls */}
          {banners.length > 1 && (
            <>
              <button
                onClick={prevBanner}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={nextBanner}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
              
              {/* Banner Indicators */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {banners.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentBanner(index)}
                    className={`w-3 h-3 rounded-full ${
                      index === currentBanner ? 'bg-white' : 'bg-white/50'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <Truck className="h-12 w-12 mx-auto mb-4 text-gray-700" />
              <h3 className="font-semibold mb-2">Pengiriman Cepat</h3>
              <p className="text-sm text-gray-600">Gratis ongkir untuk pembelian di atas Rp 200.000</p>
            </div>
            <div className="text-center">
              <Shield className="h-12 w-12 mx-auto mb-4 text-gray-700" />
              <h3 className="font-semibold mb-2">Kualitas Terjamin</h3>
              <p className="text-sm text-gray-600">100% katun premium dan jahitan rapi</p>
            </div>
            <div className="text-center">
              <RefreshCw className="h-12 w-12 mx-auto mb-4 text-gray-700" />
              <h3 className="font-semibold mb-2">Retur 7 Hari</h3>
              <p className="text-sm text-gray-600">Jika tidak puas, uang kembali</p>
            </div>
            <div className="text-center">
              <Star className="h-12 w-12 mx-auto mb-4 text-gray-700" />
              <h3 className="font-semibold mb-2">Terpercaya</h3>
              <p className="text-sm text-gray-600">Ribuan pelanggan puas</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section id="products" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Produk Unggulan</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Koleksi kaos premium dengan desain minimalis yang sempurna untuk gaya kasual sehari-hari
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <Card key={product.id} className="group hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  <div className="relative overflow-hidden">
                    <img
                      src={product.images?.[0]?.url || '/api/placeholder/300/300'}
                      alt={product.name}
                      className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {product.priceDiscount && (
                      <Badge className="absolute top-2 left-2 bg-red-500">
                        -{Math.round((1 - product.priceDiscount / product.price) * 100)}%
                      </Badge>
                    )}
                  </div>
                  <div className="p-4">
                    <Badge variant="secondary" className="mb-2">{product.category?.name}</Badge>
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
                    <Button 
                      onClick={() => addToCart(product.id, product.variants?.[0]?.id)}
                      className="w-full bg-black text-white hover:bg-gray-800"
                      disabled={!product.variants?.[0]?.stock}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      <Link href="/cart" className="flex items-center">
                        {product.variants?.[0]?.stock ? 'Tambah ke Keranjang' : 'Stok Habis'}
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Apa Kata Mereka</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Testimoni dari pelanggan setia Kaos DARA
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.id}>
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-gray-200 rounded-full mr-4 flex items-center justify-center">
                      <span className="text-gray-600 font-semibold">
                        {testimonial.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-semibold">{testimonial.name}</h4>
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < testimonial.rating
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-600 italic">"{testimonial.comment}"</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-black text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Siap Tampil Lebih Percaya Diri?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Dapatkan koleksi terbaru Kaos DARA dengan kualitas premium dan desain minimalis yang timeless.
          </p>
          <Button size="lg" className="bg-white text-black hover:bg-gray-100">
            Belanja Sekarang
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-2xl font-bold mb-4">SHOP DARA</h3>
              <p className="text-gray-400">
                Kaos premium dengan desain minimalis untuk gaya kasual yang elegan.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Kategori</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Kaos Basic</a></li>
                <li><a href="#" className="hover:text-white">Kaos Premium</a></li>
                <li><a href="#" className="hover:text-white">Kaos Sport</a></li>
                <li><a href="#" className="hover:text-white">Kaos Minimalis</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Layanan</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Pengiriman</a></li>
                <li><a href="#" className="hover:text-white">Pengembalian</a></li>
                <li><a href="#" className="hover:text-white">Ukuran</a></li>
                <li><a href="#" className="hover:text-white">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Kontak</h4>
              <ul className="space-y-2 text-gray-400">
                <li>WhatsApp: +62 812-3456-7890</li>
                <li>Email: info@kaosdara.com</li>
                <li>Jakarta, Indonesia</li>
              </ul>
            </div>
          </div>
          <Separator className="my-8 bg-gray-800" />
          <div className="text-center text-gray-400">
            <p>&copy; 2025 Kaos DARA. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}