import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { MapPin, Search } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import Image from "next/image"

export const metadata = {
  title: "Explore Destinations | Wanderlust Travel Agency",
  description: "Discover amazing travel destinations around the world with expert guides and recommendations",
}

export default async function DestinationsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; country?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  // Build query
  let query = supabase.from("destinations").select("*").order("featured", { ascending: false })

  if (params.search) {
    query = query.or(
      `name.ilike.%${params.search}%,country.ilike.%${params.search}%,description.ilike.%${params.search}%`,
    )
  }

  if (params.country) {
    query = query.eq("country", params.country)
  }

  const { data: destinations } = await query

  // Get unique countries for filter
  const { data: countries } = await supabase.from("destinations").select("country").order("country")
  const uniqueCountries = [...new Set(countries?.map((d) => d.country) || [])]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <Badge variant="secondary">Explore the World</Badge>
            <h1 className="text-4xl md:text-5xl font-bold">Discover Amazing Destinations</h1>
            <p className="text-lg text-muted-foreground">
              From tropical paradises to bustling cities, find your perfect travel destination
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mt-8">
            <form action="/destinations" method="get" className="relative">
              <input
                type="text"
                name="search"
                placeholder="Search destinations..."
                defaultValue={params.search}
                className="w-full px-6 py-4 rounded-full border bg-background shadow-sm pr-14 focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors"
              >
                <Search className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 border-b bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-2">
            <Link href="/destinations">
              <Button variant={!params.country ? "default" : "outline"} size="sm">
                All Countries
              </Button>
            </Link>
            {uniqueCountries.map((country) => (
              <Link key={country} href={`/destinations?country=${country}`}>
                <Button variant={params.country === country ? "default" : "outline"} size="sm">
                  {country}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Destinations Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {destinations && destinations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {destinations.map((destination) => (
                <Link key={destination.id} href={`/destinations/${destination.id}`}>
                  <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group h-full">
                    <div className="relative h-64 overflow-hidden">
                      <Image
                        src={destination.image_url || "/placeholder.svg?height=256&width=384"}
                        alt={destination.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      {destination.featured && <Badge className="absolute top-4 right-4 bg-primary">Featured</Badge>}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-6">
                        <div className="flex items-center gap-2 text-white/90 mb-2">
                          <MapPin className="h-4 w-4" />
                          <span className="text-sm font-medium">{destination.country}</span>
                        </div>
                        <h3 className="text-2xl font-bold text-white">{destination.name}</h3>
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <p className="text-sm text-muted-foreground line-clamp-3">{destination.short_description}</p>
                      <Button className="w-full mt-4 bg-transparent" variant="outline">
                        View Details
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No destinations found. Try a different search.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
