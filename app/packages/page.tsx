import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { MapPin, Calendar, Users, TrendingDown, Search } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import Image from "next/image"

export const metadata = {
  title: "Travel Packages | Wanderlust Travel Agency",
  description: "Browse our curated travel packages with exclusive deals and customization options",
}

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; destination?: string; max_price?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  // Build query
  let query = supabase.from("packages").select("*, destinations(*)").order("featured", { ascending: false })

  if (params.search) {
    query = query.or(`name.ilike.%${params.search}%,description.ilike.%${params.search}%`)
  }

  if (params.destination) {
    query = query.eq("destination_id", params.destination)
  }

  if (params.max_price) {
    query = query.lte("price", params.max_price)
  }

  const { data: packages } = await query

  // Get destinations for filter
  const { data: destinations } = await supabase.from("destinations").select("id, name").order("name")

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <Badge variant="secondary">Best Value Deals</Badge>
            <h1 className="text-4xl md:text-5xl font-bold">Travel Packages</h1>
            <p className="text-lg text-muted-foreground">
              Handcrafted vacation packages with exclusive deals, customization options, and unforgettable experiences
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mt-8">
            <form action="/packages" method="get" className="relative">
              <input
                type="text"
                name="search"
                placeholder="Search packages..."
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
            <Link href="/packages">
              <Button variant={!params.destination ? "default" : "outline"} size="sm">
                All Destinations
              </Button>
            </Link>
            {destinations?.map((dest) => (
              <Link key={dest.id} href={`/packages?destination=${dest.id}`}>
                <Button variant={params.destination === dest.id ? "default" : "outline"} size="sm">
                  {dest.name}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Packages Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {packages && packages.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <Link key={pkg.id} href={`/packages/${pkg.id}`}>
                  <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group h-full flex flex-col">
                    <div className="relative h-64 overflow-hidden">
                      <Image
                        src={pkg.images?.[0] || "/placeholder.svg?height=256&width=384"}
                        alt={pkg.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      {pkg.featured && <Badge className="absolute top-4 right-4 bg-primary">Featured</Badge>}
                      {pkg.discount_price && (
                        <Badge className="absolute top-4 left-4 bg-destructive">
                          <TrendingDown className="h-3 w-3 mr-1" />
                          Save ${(Number(pkg.price) - Number(pkg.discount_price)).toFixed(0)}
                        </Badge>
                      )}
                    </div>
                    <CardContent className="p-6 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <MapPin className="h-4 w-4" />
                        <span>{pkg.destinations?.name}</span>
                      </div>
                      <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{pkg.name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{pkg.description}</p>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {pkg.duration_days} Days / {pkg.duration_nights} Nights
                            </span>
                          </div>
                          {pkg.max_travelers && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Users className="h-4 w-4" />
                              <span>Max {pkg.max_travelers}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-end justify-between border-t pt-3">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Starting from</p>
                            {pkg.discount_price ? (
                              <div className="space-y-1">
                                <div className="text-sm text-muted-foreground line-through">${pkg.price}</div>
                                <div className="text-2xl font-bold text-primary">${pkg.discount_price}</div>
                              </div>
                            ) : (
                              <div className="text-2xl font-bold">${pkg.price}</div>
                            )}
                          </div>
                          <Button size="sm" className="bg-transparent" variant="outline">
                            View Details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No packages found. Try a different search.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
