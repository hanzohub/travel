import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { MapPin, Hotel, Activity, Package, Star, ArrowLeft, FileText } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Image from "next/image"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: destination } = await supabase.from("destinations").select("*").eq("id", id).single()

  return {
    title: `${destination?.name || "Destination"} | Wanderlust Travel Agency`,
    description: destination?.description || "Explore this amazing destination",
  }
}

export default async function DestinationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch destination details
  const { data: destination, error } = await supabase.from("destinations").select("*").eq("id", id).single()

  if (error || !destination) {
    notFound()
  }

  // Fetch related data
  const { data: hotels } = await supabase
    .from("hotels")
    .select("*")
    .eq("destination_id", id)
    .order("featured", { ascending: false })
    .limit(6)

  const { data: activities } = await supabase
    .from("activities")
    .select("*")
    .eq("destination_id", id)
    .order("featured", { ascending: false })
    .limit(6)

  const { data: packages } = await supabase
    .from("packages")
    .select("*")
    .eq("destination_id", id)
    .order("featured", { ascending: false })
    .limit(6)

  const { data: visaInfo } = await supabase.from("visa_info").select("*").eq("destination_id", id).single()

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[500px]">
        <Image
          src={destination.image_url || "/placeholder.svg?height=500&width=1200"}
          alt={destination.name}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="absolute inset-0 flex items-end">
          <div className="container mx-auto px-4 pb-12">
            <Link href="/destinations" className="inline-flex items-center gap-2 text-white mb-4 hover:underline">
              <ArrowLeft className="h-4 w-4" />
              Back to Destinations
            </Link>
            <div className="flex items-center gap-3 text-white/90 mb-3">
              <MapPin className="h-5 w-5" />
              <span className="text-lg font-medium">{destination.country}</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">{destination.name}</h1>
            <p className="text-xl text-white/90 max-w-3xl">{destination.short_description}</p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="overview" className="space-y-8">
            <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="hotels">Hotels</TabsTrigger>
              <TabsTrigger value="activities">Activities</TabsTrigger>
              <TabsTrigger value="packages">Packages</TabsTrigger>
              <TabsTrigger value="visa">Visa Info</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-8">
              <Card>
                <CardContent className="p-8">
                  <h2 className="text-2xl font-bold mb-4">About {destination.name}</h2>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{destination.description}</p>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Hotels Tab */}
            <TabsContent value="hotels" className="space-y-6">
              {hotels && hotels.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {hotels.map((hotel) => (
                    <Card key={hotel.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="relative h-48">
                        <Image
                          src={hotel.images?.[0] || "/placeholder.svg?height=192&width=384"}
                          alt={hotel.name}
                          fill
                          className="object-cover"
                        />
                        {hotel.featured && <Badge className="absolute top-3 right-3 bg-primary">Featured</Badge>}
                      </div>
                      <CardContent className="p-6">
                        <div className="flex items-center gap-1 mb-2">
                          {[...Array(hotel.star_rating || 0)].map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                          ))}
                        </div>
                        <h3 className="text-xl font-bold mb-2">{hotel.name}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{hotel.description}</p>
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-sm text-muted-foreground">From</span>
                            <div className="text-2xl font-bold">${hotel.price_per_night}</div>
                            <span className="text-sm text-muted-foreground">per night</span>
                          </div>
                          <Button asChild>
                            <Link href={`/hotels/${hotel.id}`}>View Details</Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Hotel className="h-12 w-12 text-muted mx-auto mb-4" />
                    <p className="text-muted-foreground">No hotels available for this destination yet.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Activities Tab */}
            <TabsContent value="activities" className="space-y-6">
              {activities && activities.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {activities.map((activity) => (
                    <Link key={activity.id} href={`/activities/${activity.id}`}>
                      <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full">
                        <div className="relative h-48">
                          <Image
                            src={activity.images?.[0] || "/placeholder.svg?height=192&width=384"}
                            alt={activity.name}
                            fill
                            className="object-cover"
                          />
                          {activity.category && <Badge className="absolute top-3 left-3">{activity.category}</Badge>}
                        </div>
                        <CardContent className="p-6">
                          <h3 className="text-lg font-bold mb-2">{activity.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{activity.description}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">{activity.duration}</span>
                            <span className="text-lg font-bold">${activity.price}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Activity className="h-12 w-12 text-muted mx-auto mb-4" />
                    <p className="text-muted-foreground">No activities available for this destination yet.</p>
                  </CardContent>
                </Card>
              )}
              {activities && activities.length > 0 && (
                <div className="text-center">
                  <Button variant="outline" size="lg" asChild>
                    <Link href={`/activities?destination=${id}`}>View All Activities</Link>
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* Packages Tab */}
            <TabsContent value="packages" className="space-y-6">
              {packages && packages.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {packages.map((pkg) => (
                    <Link key={pkg.id} href={`/packages/${pkg.id}`}>
                      <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full">
                        <div className="relative h-48">
                          <Image
                            src={pkg.images?.[0] || "/placeholder.svg?height=192&width=384"}
                            alt={pkg.name}
                            fill
                            className="object-cover"
                          />
                          {pkg.discount_price && (
                            <Badge className="absolute top-3 right-3 bg-destructive">
                              Save ${(Number(pkg.price) - Number(pkg.discount_price)).toFixed(0)}
                            </Badge>
                          )}
                        </div>
                        <CardContent className="p-6">
                          <h3 className="text-lg font-bold mb-2">{pkg.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{pkg.description}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">
                              {pkg.duration_days}D / {pkg.duration_nights}N
                            </span>
                            <div className="text-right">
                              {pkg.discount_price ? (
                                <div className="text-lg font-bold text-primary">${pkg.discount_price}</div>
                              ) : (
                                <div className="text-lg font-bold">${pkg.price}</div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Package className="h-12 w-12 text-muted mx-auto mb-4" />
                    <p className="text-muted-foreground">No packages available for this destination yet.</p>
                  </CardContent>
                </Card>
              )}
              {packages && packages.length > 0 && (
                <div className="text-center">
                  <Button size="lg" asChild>
                    <Link href={`/packages?destination=${id}`}>View All Packages</Link>
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* Visa Info Tab */}
            <TabsContent value="visa" className="space-y-6">
              {visaInfo ? (
                <Card>
                  <CardContent className="p-8 space-y-6">
                    <div>
                      <h3 className="text-xl font-bold mb-2">Visa Requirements</h3>
                      <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                        {visaInfo.requirements}
                      </p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-6">
                      <div>
                        <h4 className="font-semibold mb-2">Processing Time</h4>
                        <p className="text-muted-foreground">{visaInfo.processing_time}</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Validity</h4>
                        <p className="text-muted-foreground">{visaInfo.validity}</p>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Fees</h4>
                        <p className="text-muted-foreground">{visaInfo.fees}</p>
                      </div>
                    </div>
                    {visaInfo.documents_needed && visaInfo.documents_needed.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-3">Required Documents</h4>
                        <ul className="space-y-2">
                          {visaInfo.documents_needed.map((doc: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-2 text-muted-foreground">
                              <FileText className="h-4 w-4 mt-0.5 flex-shrink-0" />
                              <span>{doc}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <FileText className="h-12 w-12 text-muted mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">
                      No visa information available for this destination yet.
                    </p>
                    <Button variant="outline" asChild>
                      <Link href="/contact">Contact Us for Visa Assistance</Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </div>
  )
}
