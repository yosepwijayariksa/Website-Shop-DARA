'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Truck, Package, Clock, Check, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

interface ShippingOption {
  courier: string
  service: string
  serviceName: string
  description: string
  cost: number
  etd: string
}

interface ShippingData {
  origin: string
  destination: string
  weight: number
  results: ShippingOption[]
}

const cities = [
  'Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta', 'Semarang',
  'Medan', 'Palembang', 'Makassar', 'Denpasar', 'Batam',
  'Balikpapan', 'Samarinda', 'Pontianak', 'Manado', 'Mataram',
  'Kupang', 'Jayapura', 'Ambon', 'Ternate', 'Banda Aceh'
]

export default function ShippingPage() {
  const [origin, setOrigin] = useState('Jakarta')
  const [destination, setDestination] = useState('')
  const [weight, setWeight] = useState('500')
  const [shippingData, setShippingData] = useState<ShippingData | null>(null)
  const [loading, setLoading] = useState(false)
  const [selectedOption, setSelectedOption] = useState<ShippingOption | null>(null)

  const calculateShipping = async () => {
    if (!destination || !weight) {
      alert('Mohon lengkapi tujuan pengiriman dan berat')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(
        `/api/shipping?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&weight=${weight}`
      )
      
      if (response.ok) {
        const data = await response.json()
        setShippingData(data.data)
        setSelectedOption(null)
      } else {
        alert('Gagal menghitung ongkir. Silakan coba lagi.')
      }
    } catch (error) {
      console.error('Error calculating shipping:', error)
      alert('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price)
  }

  const formatWeight = (weight: number) => {
    if (weight >= 1000) {
      return `${(weight / 1000).toFixed(1)} kg`
    }
    return `${weight} gram`
  }

  const getCourierIcon = (courier: string) => {
    switch (courier.toLowerCase()) {
      case 'jne':
        return '📦'
      case 'j&t':
        return '🚚'
      case 'sicepat':
        return '⚡'
      case 'pos':
        return '📮'
      default:
        return '📦'
    }
  }

  const getServiceColor = (service: string) => {
    switch (service.toUpperCase()) {
      case 'YES':
      case 'SD':
      case 'BEST':
      case 'EXPRESS':
        return 'bg-green-100 text-green-800'
      case 'REG':
      case 'EZ':
      case 'OKE':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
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
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-4">Kalkulator Ongkir</h1>
            <p className="text-gray-600">Hitung biaya pengiriman untuk berbagai kurir di Indonesia</p>
          </div>

          {/* Shipping Calculator Form */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Informasi Pengiriman
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="origin">Asal Pengiriman</Label>
                  <Select value={origin} onValueChange={setOrigin}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kota asal" />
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
                  <Label htmlFor="destination">Tujuan Pengiriman</Label>
                  <Select value={destination} onValueChange={setDestination}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kota tujuan" />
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
                  <Label htmlFor="weight">Berat Paket (gram)</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="Masukkan berat dalam gram"
                    min="1"
                    max="30000"
                  />
                </div>

                <div className="flex items-end">
                  <Button 
                    onClick={calculateShipping}
                    disabled={loading || !destination || !weight}
                    className="w-full bg-black text-white hover:bg-gray-800"
                  >
                    {loading ? 'Menghitung...' : 'Hitung Ongkir'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Results */}
          {shippingData && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Shipping Options */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      Opsi Pengiriman
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {shippingData.results.map((option, index) => (
                        <div
                          key={`${option.courier}-${option.service}`}
                          className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                            selectedOption?.courier === option.courier && selectedOption?.service === option.service
                              ? 'border-black bg-black/5'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedOption(option)}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-lg">{getCourierIcon(option.courier)}</span>
                                <div>
                                  <div className="font-semibold">{option.courier}</div>
                                  <div className="text-sm text-gray-600">{option.serviceName}</div>
                                </div>
                                <Badge className={getServiceColor(option.service)}>
                                  {option.service}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-1 text-sm text-gray-600">
                                <Clock className="h-3 w-3" />
                                <span>{option.etd}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-lg">
                                {formatPrice(option.cost)}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Selected Option Details */}
              {selectedOption && (
                <div>
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Check className="h-5 w-5 text-green-600" />
                        Detail Pengiriman
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-sm text-gray-600">Kurir</Label>
                            <div className="font-semibold flex items-center gap-2">
                              <span className="text-lg">{getCourierIcon(selectedOption.courier)}</span>
                              {selectedOption.courier}
                            </div>
                          </div>
                          <div>
                            <Label className="text-sm text-gray-600">Layanan</Label>
                            <div className="font-semibold">{selectedOption.serviceName}</div>
                          </div>
                          <div>
                            <Label className="text-sm text-gray-600">Estimasi</Label>
                            <div className="font-semibold flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {selectedOption.etd}
                            </div>
                          </div>
                          <div>
                            <Label className="text-sm text-gray-600">Biaya</Label>
                            <div className="font-bold text-lg text-black">
                              {formatPrice(selectedOption.cost)}
                            </div>
                          </div>
                        </div>

                        <Separator />

                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-semibold mb-2">Ringkasan Pengiriman</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Dari:</span>
                              <span>{shippingData.origin}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Ke:</span>
                              <span>{shippingData.destination}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Berat:</span>
                              <span>{formatWeight(shippingData.weight)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Total Biaya:</span>
                              <span className="font-bold text-lg">{formatPrice(selectedOption.cost)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 space-y-2">
                          <Button className="w-full bg-black text-white hover:bg-gray-800">
                            Pilih Layanan Ini
                          </Button>
                          <Button variant="outline" className="w-full">
                            Kembali ke Kalkulator
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}

          {/* Info Section */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Informasi Penting</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Truck className="h-4 w-4" />
                    Layanan Tersedia
                  </h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• JNE: REG, YES, OKE</li>
                    <li>• J&T: EZ, Same Day</li>
                    <li>• SiCepat: REG, BEST</li>
                    <li>• POS Indonesia: REG, Express</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Catatan</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Estimasi hari kerja</li>
                    <li>• Berat maksimal 30kg</li>
                    <li>• Harga dapat berubah sewaktu-waktu</li>
                    <li>• Biaya tambahan untuk daerah terpencil</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}