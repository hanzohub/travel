"use client"

import type React from "react"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { CalendarIcon, Users, MapPin, DollarSign, AlertCircle } from "lucide-react"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import Image from "next/image"

interface Package {
  id: string
  name: string
  description: string
  price: number
  discount_price: number | null
  duration_days: number
  duration_nights: number
  images: string[]
  destinations: {
    name: string
  } | null
}

export default function BookPackagePage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [pkg, setPkg] = useState<Package | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<any>(null)

  const [formData, setFormData] = useState({
    checkIn: "",
    checkOut: "",
    guestsCount: 2,
    specialRequests: "",
  })

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient()

      // Check if user is logged in
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push(`/auth/login?redirect=/booking/package/${params.id}`)
        return
      }
      setUser(user)

      // Fetch package
      const { data } = await supabase.from("packages").select("*, destinations(name)").eq("id", params.id).single()

      if (data) {
        setPkg(data as Package)
      }
      setIsLoading(false)
    }
    fetchData()
  }, [params.id, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    const supabase = createClient()

    try {
      const totalAmount = (Number(pkg?.discount_price) || Number(pkg?.price) || 0) * formData.guestsCount

      // Generate booking reference
      const bookingReference = `BK${Date.now().toString().slice(-10)}`

      const { data: booking, error: bookingError } = await supabase
        .from("bookings")
        .insert({
          user_id: user.id,
          package_id: pkg?.id,
          booking_type: "package",
          status: "pending",
          payment_status: "pending",
          payment_method: "bank_transfer",
          total_amount: totalAmount,
          check_in: formData.checkIn,
          check_out: formData.checkOut,
          guests_count: formData.guestsCount,
          special_requests: formData.specialRequests,
          booking_reference: bookingReference,
        })
        .select()
        .single()

      if (bookingError) throw bookingError

      // Create notification
      await supabase.from("notifications").insert({
        user_id: user.id,
        title: "Booking Created",
        message: `Your booking (${bookingReference}) has been created. Please complete the payment.`,
        type: "booking",
        link: `/dashboard/bookings/${booking.id}`,
      })

      router.push(`/booking/${booking.id}/payment`)
    } catch (err: any) {
      setError(err.message || "Failed to create booking")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!pkg) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Package not found</p>
      </div>
    )
  }

  const pricePerPerson = Number(pkg.discount_price) || Number(pkg.price)
  const totalAmount = pricePerPerson * formData.guestsCount

  return (
    <div className="min-h-screen py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Complete Your Booking</h1>
          <p className="text-muted-foreground mb-8">Fill in your travel details to continue</p>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Booking Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-8">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="checkIn">Check-in Date</Label>
                        <Input
                          id="checkIn"
                          type="date"
                          required
                          value={formData.checkIn}
                          onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
                          min={new Date().toISOString().split("T")[0]}
                        />
                      </div>
                      <div>
                        <Label htmlFor="checkOut">Check-out Date</Label>
                        <Input
                          id="checkOut"
                          type="date"
                          required
                          value={formData.checkOut}
                          onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
                          min={formData.checkIn || new Date().toISOString().split("T")[0]}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="guests">Number of Travelers</Label>
                      <Input
                        id="guests"
                        type="number"
                        required
                        min={1}
                        value={formData.guestsCount}
                        onChange={(e) =>
                          setFormData({ ...formData, guestsCount: Number.parseInt(e.target.value) || 1 })
                        }
                      />
                    </div>

                    <div>
                      <Label htmlFor="requests">Special Requests (Optional)</Label>
                      <Textarea
                        id="requests"
                        placeholder="Any special requirements or preferences..."
                        value={formData.specialRequests}
                        onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
                        rows={4}
                      />
                    </div>

                    {error && (
                      <div className="flex items-start gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-md">
                        <AlertCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-destructive">{error}</p>
                      </div>
                    )}

                    <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                      {isSubmitting ? "Creating Booking..." : "Continue to Payment"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Booking Summary */}
            <div>
              <Card className="sticky top-24">
                <CardContent className="p-6 space-y-4">
                  <h3 className="font-semibold text-lg">Booking Summary</h3>

                  <div className="relative h-40 rounded-md overflow-hidden">
                    <Image
                      src={pkg.images?.[0] || "/placeholder.svg?height=160&width=300"}
                      alt={pkg.name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div>
                    <h4 className="font-semibold">{pkg.name}</h4>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                      <MapPin className="h-3 w-3" />
                      <span>{pkg.destinations?.name}</span>
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <CalendarIcon className="h-4 w-4" />
                        <span>Duration</span>
                      </div>
                      <span className="font-medium">
                        {pkg.duration_days}D / {pkg.duration_nights}N
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>Travelers</span>
                      </div>
                      <span className="font-medium">{formData.guestsCount}</span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <DollarSign className="h-4 w-4" />
                        <span>Price per person</span>
                      </div>
                      <span className="font-medium">${pricePerPerson}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <span className="font-semibold">Total Amount</span>
                    <span className="text-2xl font-bold text-primary">${totalAmount}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
