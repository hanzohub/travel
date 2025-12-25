"use client"

import type React from "react"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Copy, Check, AlertCircle, Building2, CreditCard, FileText } from "lucide-react"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { BANK_CONFIG, PAYMENT_INSTRUCTIONS } from "@/lib/bank-config"

export default function PaymentPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [booking, setBooking] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [paymentData, setPaymentData] = useState({
    bankName: "",
    accountHolder: "",
    transactionReference: "",
    paymentProofUrl: "",
    notes: "",
  })

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient()

      // Check auth
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push("/auth/login")
        return
      }

      // Fetch booking
      const { data: bookingData } = await supabase
        .from("bookings")
        .select("*, packages(name, images)")
        .eq("id", params.id)
        .eq("user_id", user.id)
        .single()

      if (bookingData) {
        setBooking(bookingData)

        // Check if payment already submitted
        const { data: existingPayment } = await supabase
          .from("payment_details")
          .select("*")
          .eq("booking_id", params.id)
          .single()

        if (existingPayment) {
          router.push(`/dashboard/bookings/${params.id}`)
          return
        }
      }

      setIsLoading(false)
    }
    fetchData()
  }, [params.id, router])

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    const supabase = createClient()

    try {
      // Create payment details record
      const { error: paymentError } = await supabase.from("payment_details").insert({
        booking_id: params.id,
        bank_name: paymentData.bankName,
        account_holder: paymentData.accountHolder,
        transaction_reference: paymentData.transactionReference,
        payment_proof_url: paymentData.paymentProofUrl,
        notes: paymentData.notes,
        verified: false,
      })

      if (paymentError) throw paymentError

      // Create notification
      await supabase.from("notifications").insert({
        user_id: booking.user_id,
        title: "Payment Submitted",
        message: `Payment details for booking ${booking.booking_reference} have been submitted for verification.`,
        type: "payment",
        link: `/dashboard/bookings/${params.id}`,
      })

      router.push(`/booking/${params.id}/confirmation`)
    } catch (err: any) {
      setError(err.message || "Failed to submit payment details")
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

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Booking not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <CreditCard className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Complete Payment</h1>
            <p className="text-muted-foreground">Booking Reference: {booking.booking_reference}</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Payment Instructions */}
            <div className="lg:col-span-2 space-y-6">
              {/* Bank Details */}
              <Card>
                <CardContent className="p-8 space-y-6">
                  <div>
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-primary" />
                      Bank Transfer Details
                    </h2>
                    <p className="text-sm text-muted-foreground mb-6">
                      Please transfer the exact amount to the following bank account:
                    </p>
                  </div>

                  <div className="space-y-4 bg-muted/50 p-6 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Bank Name</p>
                        <p className="font-semibold">{BANK_CONFIG.bankName}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(BANK_CONFIG.bankName)}
                        className="flex items-center gap-2"
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Account Holder</p>
                        <p className="font-semibold">{BANK_CONFIG.accountName}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(BANK_CONFIG.accountName)}
                        className="flex items-center gap-2"
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Account Number</p>
                        <p className="font-semibold font-mono">{BANK_CONFIG.accountNumber}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(BANK_CONFIG.accountNumber)}
                        className="flex items-center gap-2"
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Routing Number</p>
                        <p className="font-semibold font-mono">{BANK_CONFIG.routingNumber}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(BANK_CONFIG.routingNumber)}
                        className="flex items-center gap-2"
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">SWIFT Code</p>
                        <p className="font-semibold font-mono">{BANK_CONFIG.swiftCode}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(BANK_CONFIG.swiftCode)}
                        className="flex items-center gap-2"
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>

                    <div className="pt-4 border-t">
                      <p className="text-sm text-muted-foreground">Amount to Transfer</p>
                      <p className="text-3xl font-bold text-primary">${booking.total_amount}</p>
                    </div>

                    <div className="pt-4 border-t">
                      <p className="text-sm font-medium mb-3 flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Payment Instructions
                      </p>
                      <ul className="text-sm space-y-2 text-muted-foreground">
                        {PAYMENT_INSTRUCTIONS.map((instruction, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-primary font-semibold mt-0.5">{idx + 1}.</span>
                            <span>{instruction}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Proof Form */}
              <Card>
                <CardContent className="p-8">
                  <h2 className="text-xl font-bold mb-6">Submit Payment Confirmation</h2>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <Label htmlFor="bankName">Your Bank Name</Label>
                      <Input
                        id="bankName"
                        required
                        value={paymentData.bankName}
                        onChange={(e) => setPaymentData({ ...paymentData, bankName: e.target.value })}
                        placeholder="e.g., Chase Bank"
                      />
                    </div>

                    <div>
                      <Label htmlFor="accountHolder">Your Account Holder Name</Label>
                      <Input
                        id="accountHolder"
                        required
                        value={paymentData.accountHolder}
                        onChange={(e) => setPaymentData({ ...paymentData, accountHolder: e.target.value })}
                        placeholder="As shown on your bank account"
                      />
                    </div>

                    <div>
                      <Label htmlFor="transactionRef">Transaction Reference Number</Label>
                      <Input
                        id="transactionRef"
                        required
                        value={paymentData.transactionReference}
                        onChange={(e) => setPaymentData({ ...paymentData, transactionReference: e.target.value })}
                        placeholder="Transaction ID from your bank"
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        Use booking reference {booking.booking_reference} as payment memo
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="proofUrl">Payment Proof (Screenshot URL)</Label>
                      <Input
                        id="proofUrl"
                        type="url"
                        value={paymentData.paymentProofUrl}
                        onChange={(e) => setPaymentData({ ...paymentData, paymentProofUrl: e.target.value })}
                        placeholder="https://example.com/payment-proof.jpg"
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        Upload your payment proof to a service like Imgur and paste the link here
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="notes">Additional Notes (Optional)</Label>
                      <Textarea
                        id="notes"
                        value={paymentData.notes}
                        onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
                        placeholder="Any additional information..."
                        rows={3}
                      />
                    </div>

                    {error && (
                      <div className="flex items-start gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-md">
                        <AlertCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-destructive">{error}</p>
                      </div>
                    )}

                    <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                      {isSubmitting ? "Submitting..." : "Submit Payment Details"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Payment Summary */}
            <div>
              <Card className="sticky top-24">
                <CardContent className="p-6 space-y-4">
                  <h3 className="font-semibold">Payment Summary</h3>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Package</span>
                      <span className="font-medium">{booking.packages?.name}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Travelers</span>
                      <span className="font-medium">{booking.guests_count}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Reference</span>
                      <span className="font-medium font-mono">{booking.booking_reference}</span>
                    </div>

                    <div className="flex justify-between pt-3 border-t">
                      <span className="font-semibold">Total Amount</span>
                      <span className="text-xl font-bold text-primary">${booking.total_amount}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <Badge variant="secondary" className="w-full justify-center py-2">
                      {booking.payment_status === "pending" ? "Payment Pending" : booking.payment_status}
                    </Badge>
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
