'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Link } from 'next/link'
import { ShoppingCart, Truck, CreditCard, User, MapPin, Phone, Mail, ArrowRight, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'

interface CartItem {
  id: string
  quantity: number
  product: {
    id: string
    name: string
    slug: string
    price: number
    priceDiscount?: number
    images: Array<{
      url: string
      alt: string
    }>
  }
  variant: {
    id: string
    size: string
    color: string
    colorCode: string
    stock: number
    sku: string
  }
}

interface CartData {
  id: string
  items: CartItem[]
  subtotal: number
  totalItems: number
}

interface ShippingOption {
  courier: string
  service: string
  serviceName: string
  description: string
  cost: number
  etd: string
}

interface CheckoutData {
  customerName: string
  customerEmail: string
  customerPhone: string
  customerAddress: string
  customerCity: string
  customerProvince: string
  customerPostalCode: string
  courier: string
  courierService: string
  shippingCost: number
  notes: string
}

export default function CheckoutPage() {
  const router = useRouter()
  const [cart, setCart] = useState<CartData | null>(null)
  const [loading, setLoading] = useState(true)
  const [step, setStep] = useState(1)
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([])
  const [loadingShipping, setLoadingShipping] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  const [checkoutData, setCheckoutData] = useState<CheckoutData>({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: '',
    customerCity: '',
    customerProvince: '',
    customerPostalCode: '',
    courier: '',
    courierService: '',
    shippingCost: 0,
    notes: ''
  })

  const cities = [
    'Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta', 'Semarang',
    'Medan', 'Palembang', 'Makassar', 'Denpasar', 'Batam'
  ]

  const provinces = [
    'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur',
    'DI Yogyakarta', 'Sumatera Utara', 'Sumatera Selatan',
    'Sulawesi Selatan', 'Bali', 'Kepulauan Riau'
  ]

  useEffect(() => {
    fetchCart()
  }, [])

  const fetchCart = async () => {
    try {
      const sessionId = localStorage.getItem('sessionId')
      if (!sessionId) {
        router.push('/')
        return
      }

      const response = await fetch(`/api/cart?sessionId=${sessionId}`)
      if (response.ok) {
        const data = await response.json()
        setCart(data.data)
      } else {
        router.push('/cart')
      }
    } catch (error) {
      console.error('Error fetching cart:', error)
      router.push('/cart')
    } finally {
      setLoading(false)
    }
  }

  const calculateShipping = async () => {
    if (!checkoutData.customerCity || !cart) return

    setLoadingShipping(true)
    try {
      const totalWeight = cart.items.reduce((sum, item) => {
        const itemWeight = 200 // Default weight per item
        return sum + (itemWeight * item.quantity)
      }, 0)

      const response = await fetch(
        `/api/shipping?origin=Jakarta&destination=${encodeURIComponent(checkoutData.customerCity)}&weight=${totalWeight}`
      )
      
      if (response.ok) {
        const data = await response.json()
        setShippingOptions(data.data.results)
      } else {
        alert('Gagal menghitung ongkir. Silakan coba lagi.')
      }
    } catch (error) {
      console.error('Error calculating shipping:', error)
      alert('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setLoadingShipping(false)
    }
  }

  const selectShippingOption = (option: ShippingOption) => {
    setCheckoutData(prev => ({
      ...prev,
      courier: option.courier,
      courierService: option.service,
      shippingCost: option.cost
    }))
  }

  const validateStep1 = () => {
    if (!checkoutData.customerName || !checkoutData.customerPhone || 
        !checkoutData.customerAddress || !checkoutData.customerCity || 
        !checkoutData.customerProvince) {
      alert('Mohon lengkapi semua field yang wajib diisi.')
      return false
    }
    return true
  }

  const validateStep2 = () => {
    if (!checkoutData.courier || !checkoutData.courierService) {
      alert('Mohon pilih layanan pengiriman.')
      return false
    }
    return true
  }

  const nextStep = () => {
    if (step === 1 && validateStep1()) {
      calculateShipping()
      setStep(2)
    } else if (step === 2 && validateStep2()) {
      setStep(3)
    }
  }

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const submitOrder = async () => {
    if (!validateStep2()) return

    setSubmitting(true)
    try {
      const sessionId = localStorage.getItem('sessionId')
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          ...checkoutData
        })
      })

      if (response.ok) {
        const data = await response.json()
        alert('Pesanan berhasil dibuat! Silakan lanjut ke pembayaran.')
        router.push(`/payment?order=${data.data.invoiceNumber}`)
      } else {
        alert('Gagal membuat pesanan. Silakan coba lagi.')
      }
    } catch (error) {
      console.error('Error submitting order:', error)
      alert('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price)
  }

  const getItemPrice = (item: CartItem) => {
    const basePrice = item.product.priceDiscount || item.product.price
    return basePrice
  }

  const getTotal = () => {
    if (!cart) return 0
    return cart.subtotal + checkoutData.shippingCost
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

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <ShoppingCart className="h-24 w-24 mx-auto mb-8 text-gray-300" />
          <h1 className="text-3xl font-bold mb-4">Keranjang Kosong</h1>
          <p className="text-gray-600 mb-8">Tidak ada produk di keranjang Anda</p>
          <Link href="/">
            <Button className="bg-black text-white hover:bg-gray-800">
              Lanjut Belanja
            </Button>
          </Link>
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
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Checkout</h1>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
              <div className={`flex items-center px-3 py-1 rounded-full ${
                step >= 1 ? 'bg-black text-white' : 'bg-gray-200'
              }`}>
                <span className="font-medium">1</span>
              </div>
              <div className={`w-8 h-0.5 ${
                step >= 2 ? 'bg-black' : 'bg-gray-200'
              }`} />
              <div className={`flex items-center px-3 py-1 rounded-full ${
                step >= 2 ? 'bg-black text-white' : 'bg-gray-200'
              }`}>
                <span className="font-medium">2</span>
              </div>
              <div className={`w-8 h-0.5 ${
                step >= 3 ? 'bg-black' : 'bg-gray-200'
              }`} />
              <div className={`flex items-center px-3 py-1 rounded-full ${
                step >= 3 ? 'bg-black text-white' : 'bg-gray-200'
              }`}>
                <span className="font-medium">3</span>
              </div>
            </div>
            <div className="flex justify-center gap-4 mt-2 text-xs">
              <span className={step >= 1 ? 'text-black font-medium' : 'text-gray-500'}>
                Data Pembeli
              </span>
              <span className={step >= 2 ? 'text-black font-medium' : 'text-gray-500'}>
                Pengiriman
              </span>
              <span className={step >= 3 ? 'text-black font-medium' : 'text-gray-500'}>
                Konfirmasi
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Summary */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShoppingCart className="h-5 w-5" />
                    Ringkasan Pesanan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {cart.items.map((item) => (
                      <div key={item.id} className="flex gap-4 pb-4 border-b">
                        <div className="w-16 h-16 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                          <img
                            src={item.product.images[0]?.url || '/api/placeholder/80/80'}
                            alt={item.product.images[0]?.alt}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium">{item.product.name}</h4>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Badge variant="outline">{item.variant.size}</Badge>
                            <span>{item.variant.color}</span>
                            <span>x{item.quantity}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">
                            {formatPrice(getItemPrice(item) * item.quantity)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal ({cart.totalItems} items)</span>
                      <span className="font-medium">{formatPrice(cart.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Biaya Pengiriman</span>
                      <span className="font-medium">
                        {checkoutData.shippingCost > 0 ? formatPrice(checkoutData.shippingCost) : '-'}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-black">{formatPrice(getTotal())}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Checkout Form */}
            <div>
              <Card>
                <CardContent className="p-6">
                  {step === 1 && (
                    <div className="space-y-4">
                      <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <User className="h-5 w-5" />
                        Data Pembeli
                      </h3>
                      
                      <div>
                        <Label htmlFor="customerName">Nama Lengkap *</Label>
                        <Input
                          id="customerName"
                          value={checkoutData.customerName}
                          onChange={(e) => setCheckoutData(prev => ({ ...prev, customerName: e.target.value }))}
                          placeholder="Masukkan nama lengkap"
                        />
                      </div>

                      <div>
                        <Label htmlFor="customerEmail">Email</Label>
                        <Input
                          id="customerEmail"
                          type="email"
                          value={checkoutData.customerEmail}
                          onChange={(e) => setCheckoutData(prev => ({ ...prev, customerEmail: e.target.value }))}
                          placeholder="email@example.com"
                        />
                      </div>

                      <div>
                        <Label htmlFor="customerPhone">No. HP *</Label>
                        <Input
                          id="customerPhone"
                          value={checkoutData.customerPhone}
                          onChange={(e) => setCheckoutData(prev => ({ ...prev, customerPhone: e.target.value }))}
                          placeholder="0812-3456-7890"
                        />
                      </div>

                      <div>
                        <Label htmlFor="customerAddress">Alamat Lengkap *</Label>
                        <Textarea
                          id="customerAddress"
                          value={checkoutData.customerAddress}
                          onChange={(e) => setCheckoutData(prev => ({ ...prev, customerAddress: e.target.value }))}
                          placeholder="Jl. Contoh No. 123, RT/RW 001/002, Kelurahan, Kecamatan"
                          rows={3}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="customerCity">Kota *</Label>
                          <Select value={checkoutData.customerCity} onValueChange={(value) => setCheckoutData(prev => ({ ...prev, customerCity: value }))}>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih kota" />
                            </SelectTrigger>
                            <SelectContent>
                              {cities.map((city) => (
                                <SelectItem key={city} value={city}>
                                  {city}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="customerProvince">Provinsi *</Label>
                          <Select value={checkoutData.customerProvince} onValueChange={(value) => setCheckoutData(prev => ({ ...prev, customerProvince: value }))}>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih provinsi" />
                            </SelectTrigger>
                            <SelectContent>
                              {provinces.map((province) => (
                                <SelectItem key={province} value={province}>
                                  {province}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="customerPostalCode">Kode Pos</Label>
                        <Input
                          id="customerPostalCode"
                          value={checkoutData.customerPostalCode}
                          onChange={(e) => setCheckoutData(prev => ({ ...prev, customerPostalCode: e.target.value }))}
                          placeholder="12345"
                        />
                      </div>

                      <div className="flex justify-between">
                        <Button variant="outline" onClick={() => router.push('/cart')}>
                          Kembali ke Keranjang
                        </Button>
                        <Button onClick={nextStep} className="bg-black text-white hover:bg-gray-800">
                          Lanjut ke Pengiriman
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-4">
                      <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <Truck className="h-5 w-5" />
                        Metode Pengiriman
                      </h3>

                      <div>
                        <Label>Dari: Jakarta</Label>
                        <div className="text-sm text-gray-600">Ke: {checkoutData.customerCity}</div>
                      </div>

                      {loadingShipping ? (
                        <div className="text-center py-8">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto mb-4"></div>
                          <p className="text-gray-600">Menghitung ongkir...</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {shippingOptions.map((option) => (
                            <div
                              key={`${option.courier}-${option.service}`}
                              className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                                checkoutData.courier === option.courier && checkoutData.courierService === option.service
                                  ? 'border-black bg-black/5'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                              onClick={() => selectShippingOption(option)}
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="font-semibold">{option.courier}</div>
                                  <div className="text-sm text-gray-600">{option.serviceName}</div>
                                  <div className="text-sm text-gray-600">{option.etd}</div>
                                </div>
                                <div className="text-right">
                                  <div className="font-bold">{formatPrice(option.cost)}</div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex justify-between">
                        <Button variant="outline" onClick={prevStep}>
                          Kembali
                        </Button>
                        <Button onClick={nextStep} className="bg-black text-white hover:bg-gray-800" disabled={!checkoutData.courier}>
                          Lanjut ke Konfirmasi
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-4">
                      <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <Check className="h-5 w-5" />
                        Konfirmasi Pesanan
                      </h3>

                      <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                        <div>
                          <Label className="text-sm text-gray-600">Nama</Label>
                          <div className="font-medium">{checkoutData.customerName}</div>
                        </div>
                        <div>
                          <Label className="text-sm text-gray-600">No. HP</Label>
                          <div className="font-medium">{checkoutData.customerPhone}</div>
                        </div>
                        <div>
                          <Label className="text-sm text-gray-600">Alamat</Label>
                          <div className="font-medium">{checkoutData.customerAddress}</div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-sm text-gray-600">Kota</Label>
                            <div className="font-medium">{checkoutData.customerCity}</div>
                          </div>
                          <div>
                            <Label className="text-sm text-gray-600">Pengiriman</Label>
                            <div className="font-medium">
                              {checkoutData.courier} - {checkoutData.courierService}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="notes">Catatan (Opsional)</Label>
                        <Textarea
                          id="notes"
                          value={checkoutData.notes}
                          onChange={(e) => setCheckoutData(prev => ({ ...prev, notes: e.target.value }))}
                          placeholder="Catatan khusus untuk pesanan Anda..."
                          rows={3}
                        />
                      </div>

                      <Separator />

                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Subtotal</span>
                          <span>{formatPrice(cart.subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Biaya Pengiriman</span>
                          <span>{formatPrice(checkoutData.shippingCost)}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between text-lg font-bold">
                          <span>Total Pembayaran</span>
                          <span className="text-black">{formatPrice(getTotal())}</span>
                        </div>
                      </div>

                      <div className="flex justify-between">
                        <Button variant="outline" onClick={prevStep}>
                          Kembali
                        </Button>
                        <Button 
                          onClick={submitOrder} 
                          disabled={submitting}
                          className="bg-black text-white hover:bg-gray-800"
                        >
                          {submitting ? (
                            <div className="flex items-center">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Memproses...
                            </div>
                          ) : (
                            <div className="flex items-center">
                              <CreditCard className="h-4 w-4 mr-2" />
                              Buat Pesanan
                            </div>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}