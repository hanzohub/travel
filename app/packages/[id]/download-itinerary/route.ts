import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: pkg } = await supabase.from("packages").select("*, destinations(*)").eq("id", id).single()

  if (!pkg) {
    return new NextResponse("Package not found", { status: 404 })
  }

  // Generate simple text itinerary
  let itineraryText = `TRAVEL ITINERARY\n`
  itineraryText += `================================\n\n`
  itineraryText += `Package: ${pkg.name}\n`
  itineraryText += `Destination: ${pkg.destinations?.name}\n`
  itineraryText += `Duration: ${pkg.duration_days} Days / ${pkg.duration_nights} Nights\n`
  itineraryText += `Price: $${pkg.discount_price || pkg.price} per person\n\n`

  itineraryText += `DESCRIPTION\n`
  itineraryText += `--------------------------------\n`
  itineraryText += `${pkg.description}\n\n`

  if (pkg.itinerary && pkg.itinerary.length > 0) {
    itineraryText += `DAILY ITINERARY\n`
    itineraryText += `--------------------------------\n`
    pkg.itinerary.forEach((day: any, idx: number) => {
      itineraryText += `\nDay ${idx + 1}: ${day.title}\n`
      itineraryText += `${day.description}\n`
      if (day.activities && day.activities.length > 0) {
        itineraryText += `Activities:\n`
        day.activities.forEach((activity: string) => {
          itineraryText += `  - ${activity}\n`
        })
      }
    })
    itineraryText += `\n`
  }

  if (pkg.inclusions && pkg.inclusions.length > 0) {
    itineraryText += `WHAT'S INCLUDED\n`
    itineraryText += `--------------------------------\n`
    pkg.inclusions.forEach((item: string) => {
      itineraryText += `✓ ${item}\n`
    })
    itineraryText += `\n`
  }

  if (pkg.exclusions && pkg.exclusions.length > 0) {
    itineraryText += `WHAT'S NOT INCLUDED\n`
    itineraryText += `--------------------------------\n`
    pkg.exclusions.forEach((item: string) => {
      itineraryText += `✗ ${item}\n`
    })
    itineraryText += `\n`
  }

  itineraryText += `\nContact: info@wanderlust.com | +1 (555) 123-4567\n`
  itineraryText += `Website: wanderlust.com\n`

  return new NextResponse(itineraryText, {
    headers: {
      "Content-Type": "text/plain",
      "Content-Disposition": `attachment; filename="itinerary-${pkg.name.replace(/[^a-z0-9]/gi, "-").toLowerCase()}.txt"`,
    },
  })
}
