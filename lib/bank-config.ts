// Bank Transfer Configuration
// This file centralizes all bank account details for payment instructions

export const BANK_CONFIG = {
  bankName: process.env.NEXT_PUBLIC_BANK_NAME || "Wanderlust Travel Bank",
  accountName: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME || "Wanderlust Travel Agency",
  accountNumber: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NUMBER || "1234567890",
  routingNumber: process.env.NEXT_PUBLIC_BANK_ROUTING_NUMBER || "987654321",
  swiftCode: process.env.NEXT_PUBLIC_BANK_SWIFT_CODE || "WLTRAV123",
} as const

export const PAYMENT_INSTRUCTIONS = [
  "Transfer the total amount to the bank account below",
  "Use your booking reference as the payment reference/memo",
  "Upload proof of payment (screenshot or receipt)",
  "Payment verification typically takes 1-2 business days",
  "You'll receive email confirmation once payment is verified",
] as const
