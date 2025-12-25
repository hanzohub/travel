"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Check } from "lucide-react"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function AdminBookingDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [booking, setBooking] = useState<any>(null)
  const [paymentDetails, setPaymentDetails] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient()

      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push("/auth/login")
        return
      }

      const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()

      if (!profile?.is_admin) {
        router.push("/")
        return
      }

      const { data: bookingData } = await supabase
        .from("bookings")
        .select("*, profiles(full_name, email, phone), packages(name)")
        .eq("id", params.id)
        .single()

      if (bookingData) {
        setBooking(bookingData)

        const { data: paymentData } = await supabase
          .from("payment_details")
          .select("*")
          .eq("booking_id", params.id)
          .single()

        if (paymentData) {
          setPaymentDetails(paymentData)
        }
      }

      setIsLoading(false)
    }
    fetchData()
  }, [params.id, router])

  const updateBookingStatus = async (status: string) => {
    setIsUpdating(true)
    const supabase = createClient()

    const { error } = await supabase.from("bookings").update({ status }).eq("id", params.id)

    if (!error) {
      setBooking({ ...booking, status })

      await supabase.from("notifications").insert({
        user_id: booking.user_id,
        title: "Booking Status Updated",
        message: `Your booking status has been updated to: ${status}`,
        type: "booking",
        link: `/dashboard/bookings/${params.id}`,
      })
    }

    setIsUpdating(false)
  }

  const verifyPayment = async () => {
    setIsUpdating(true)
    const supabase = createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    const { error: paymentError } = await supabase
      .from("payment_details")
      .update({
        verified: true,
        verified_at: new Date().toISOString(),
        verified_by: user?.id,
      })
      .eq("booking_id", params.id)

    const { error: bookingError } = await supabase
      .from("bookings")
      .update({ payment_status: "paid", status: "confirmed" })
      .eq("id", params.id)

    if (!paymentError && !bookingError) {
      setPaymentDetails({ ...paymentDetails, verified: true })
      setBooking({ ...booking, payment_status: "paid", status: "confirmed" })

      await supabase.from("notifications").insert({
        user_id: booking.user_id,
        title: "Payment Verified",
        message: `Your payment for booking ${booking.booking_reference} has been verified. Your booking is now confirmed!`,
        type: "payment",
        link: `/dashboard/bookings/${params.id}`,
      })
    }

    setIsUpdating(false)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Booking not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Bookings
        </Link>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Booking Details */}
            <Card>
              <CardContent className="p-8 space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Booking Details</h2>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Reference</span>
                      <span className="font-semibold font-mono">{booking.booking_reference}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Package</span>
                      <span className="font-semibold">{booking.packages?.name || "Custom Booking"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Customer</span>
                      <span className="font-semibold">{booking.profiles?.full_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Email</span>
                      <span className="font-semibold">{booking.profiles?.email}</span>
                    </div>
                    {booking.profiles?.phone && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Phone</span>
                        <span className="font-semibold">{booking.profiles.phone}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Check-in</span>
                      <span className="font-semibold">
                        {booking.check_in ? new Date(booking.check_in).toLocaleDateString() : "TBD"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Check-out</span>
                      <span className="font-semibold">
                        {booking.check_out ? new Date(booking.check_out).toLocaleDateString() : "TBD"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Guests</span>
                      <span className="font-semibold">{booking.guests_count}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Amount</span>
                      <span className="font-semibold text-lg">${booking.total_amount}</span>
                    </div>
                    {booking.special_requests && (
                      <div>
                        <span className="text-muted-foreground block mb-2">Special Requests</span>
                        <p className="text-sm bg-muted/50 p-3 rounded-md">{booking.special_requests}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment Details */}
            {paymentDetails && (
              <Card>
                <CardContent className="p-8 space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Payment Information</h2>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Bank Name</span>
                        <span className="font-semibold">{paymentDetails.bank_name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Account Holder</span>
                        <span className="font-semibold">{paymentDetails.account_holder}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Transaction Ref</span>
                        <span className="font-semibold font-mono">{paymentDetails.transaction_reference}</span>
                      </div>
                      {paymentDetails.payment_proof_url && (
                        <div>
                          <span className="text-muted-foreground block mb-2">Payment Proof</span>
                          <a
                            href={paymentDetails.payment_proof_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline text-sm"
                          >
                            View Screenshot
                          </a>
                        </div>
                      )}
                      {paymentDetails.notes && (
                        <div>
                          <span className="text-muted-foreground block mb-2">Notes</span>
                          <p className="text-sm bg-muted/50 p-3 rounded-md">{paymentDetails.notes}</p>
                        </div>
                      )}
                      <div className="flex justify-between items-center pt-4 border-t">
                        <span className="text-muted-foreground">Verification Status</span>
                        <Badge variant={paymentDetails.verified ? "default" : "secondary"}>
                          {paymentDetails.verified ? "Verified" : "Pending Verification"}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {!paymentDetails.verified && (
                    <div className="pt-4 border-t">
                      <Button onClick={verifyPayment} disabled={isUpdating} className="w-full">
                        <Check className="h-4 w-4 mr-2" />
                        {isUpdating ? "Verifying..." : "Verify Payment"}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Actions Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6 space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Booking Status</h3>
                  <Badge
                    className="mb-4"
                    variant={
                      booking.status === "confirmed"
                        ? "default"
                        : booking.status === "cancelled"
                          ? "destructive"
                          : "secondary"
                    }
                  >
                    {booking.status}
                  </Badge>
                  <Select defaultValue={booking.status} onValueChange={updateBookingStatus} disabled={isUpdating}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Payment Status</h3>
                  <Badge
                    variant={
                      booking.payment_status === "paid"
                        ? "default"
                        : booking.payment_status === "pending"
                          ? "secondary"
                          : "outline"
                    }
                  >
                    {booking.payment_status}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Quick Actions</h3>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                    <a href={`mailto:${booking.profiles?.email}`}>Email Customer</a>
                  </Button>
                  {booking.profiles?.phone && (
                    <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                      <a href={`tel:${booking.profiles.phone}`}>Call Customer</a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
