import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { MapPin, Calendar, Check, X, Download, ArrowLeft, Hotel, Utensils, Car, TrendingDown } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Image from "next/image"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: pkg } = await supabase.from("packages").select("*").eq("id", id).single()

  return {
    title: `${pkg?.name || "Package"} | Wanderlust Travel Agency`,
    description: pkg?.description || "Explore this amazing travel package",
  }
}

export default async function PackageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch package details
  const { data: pkg, error } = await supabase.from("packages").select("*, destinations(*)").eq("id", id).single()

  if (error || !pkg) {
    notFound()
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[500px]">
        <Image
          src={pkg.images?.[0] || "/placeholder.svg?height=500&width=1200"}
          alt={pkg.name}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="absolute inset-0 flex items-end">
          <div className="container mx-auto px-4 pb-12">
            <Link href="/packages" className="inline-flex items-center gap-2 text-white mb-4 hover:underline">
              <ArrowLeft className="h-4 w-4" />
              Back to Packages
            </Link>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <div className="flex items-center gap-2 text-white/90">
                <MapPin className="h-5 w-5" />
                <span className="text-lg font-medium">{pkg.destinations?.name}</span>
              </div>
              <div className="flex items-center gap-2 text-white/90">
                <Calendar className="h-5 w-5" />
                <span className="text-lg font-medium">
                  {pkg.duration_days}D / {pkg.duration_nights}N
                </span>
              </div>
              {pkg.featured && <Badge className="bg-primary">Featured Package</Badge>}
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">{pkg.name}</h1>
            <div className="flex flex-wrap items-end gap-4">
              <div>
                {pkg.discount_price ? (
                  <div className="flex items-center gap-3">
                    <div className="text-2xl text-white/70 line-through">${pkg.price}</div>
                    <div className="text-4xl font-bold text-white">${pkg.discount_price}</div>
                    <Badge className="bg-destructive">
                      <TrendingDown className="h-3 w-3 mr-1" />
                      Save ${(Number(pkg.price) - Number(pkg.discount_price)).toFixed(0)}
                    </Badge>
                  </div>
                ) : (
                  <div className="text-4xl font-bold text-white">${pkg.price}</div>
                )}
                <p className="text-white/70 text-sm mt-1">per person</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="border-b bg-background sticky top-16 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={`/booking/package/${pkg.id}`}>Book Now</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href={`/packages/${pkg.id}/download-itinerary`}>
                <Download className="h-4 w-4 mr-2" />
                Download Itinerary
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href={`/packages/${pkg.id}/customize`}>Customize Package</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Column */}
            <div className="lg:col-span-2 space-y-8">
              <Card>
                <CardContent className="p-8">
                  <h2 className="text-2xl font-bold mb-4">About This Package</h2>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{pkg.description}</p>
                </CardContent>
              </Card>

              {/* Itinerary */}
              {pkg.itinerary && pkg.itinerary.length > 0 && (
                <Card>
                  <CardContent className="p-8">
                    <h2 className="text-2xl font-bold mb-6">Detailed Itinerary</h2>
                    <div className="space-y-6">
                      {pkg.itinerary.map((day: any, idx: number) => (
                        <div key={idx} className="flex gap-4">
                          <div className="flex-shrink-0">
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="font-bold text-primary">Day {idx + 1}</span>
                            </div>
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg mb-2">{day.title}</h3>
                            <p className="text-muted-foreground text-sm leading-relaxed">{day.description}</p>
                            {day.activities && day.activities.length > 0 && (
                              <ul className="mt-3 space-y-1">
                                {day.activities.map((activity: string, actIdx: number) => (
                                  <li key={actIdx} className="text-sm text-muted-foreground flex items-start gap-2">
                                    <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                                    <span>{activity}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* What's Included/Excluded */}
              <div className="grid md:grid-cols-2 gap-6">
                {pkg.inclusions && pkg.inclusions.length > 0 && (
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                        <Check className="h-5 w-5 text-primary" />
                        What's Included
                      </h3>
                      <ul className="space-y-2">
                        {pkg.inclusions.map((item: string, idx: number) => (
                          <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                            <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {pkg.exclusions && pkg.exclusions.length > 0 && (
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                        <X className="h-5 w-5 text-destructive" />
                        What's Not Included
                      </h3>
                      <ul className="space-y-2">
                        {pkg.exclusions.map((item: string, idx: number) => (
                          <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                            <X className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Booking Card */}
              <Card className="sticky top-24">
                <CardContent className="p-6 space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Package Price</p>
                    {pkg.discount_price ? (
                      <>
                        <div className="text-lg text-muted-foreground line-through">${pkg.price}</div>
                        <div className="text-3xl font-bold text-primary">${pkg.discount_price}</div>
                      </>
                    ) : (
                      <div className="text-3xl font-bold">${pkg.price}</div>
                    )}
                    <p className="text-sm text-muted-foreground mt-1">per person</p>
                  </div>

                  <Button asChild size="lg" className="w-full">
                    <Link href={`/booking/package/${pkg.id}`}>Book Now</Link>
                  </Button>

                  <div className="space-y-3 pt-4 border-t">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Duration</span>
                      <span className="font-medium">
                        {pkg.duration_days}D / {pkg.duration_nights}N
                      </span>
                    </div>
                    {pkg.max_travelers && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Group Size</span>
                        <span className="font-medium">Max {pkg.max_travelers} travelers</span>
                      </div>
                    )}
                    {pkg.available_from && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Available</span>
                        <span className="font-medium">
                          {new Date(pkg.available_from).toLocaleDateString()} -{" "}
                          {pkg.available_to ? new Date(pkg.available_to).toLocaleDateString() : "Ongoing"}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Package Details */}
              <Card>
                <CardContent className="p-6 space-y-4">
                  <h3 className="font-semibold text-lg mb-4">Package Details</h3>

                  {pkg.accommodation_info && (
                    <div className="flex gap-3">
                      <Hotel className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-sm mb-1">Accommodation</h4>
                        <p className="text-sm text-muted-foreground">{pkg.accommodation_info}</p>
                      </div>
                    </div>
                  )}

                  {pkg.meal_plan && (
                    <div className="flex gap-3">
                      <Utensils className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-sm mb-1">Meals</h4>
                        <p className="text-sm text-muted-foreground">{pkg.meal_plan}</p>
                      </div>
                    </div>
                  )}

                  {pkg.transportation_options && pkg.transportation_options.length > 0 && (
                    <div className="flex gap-3">
                      <Car className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-sm mb-1">Transportation</h4>
                        <p className="text-sm text-muted-foreground">{pkg.transportation_options.join(", ")}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Need Help */}
              <Card className="bg-primary/5">
                <CardContent className="p-6 space-y-3">
                  <h3 className="font-semibold">Need Help?</h3>
                  <p className="text-sm text-muted-foreground">Our travel experts are here to assist you</p>
                  <Button variant="outline" className="w-full bg-transparent" asChild>
                    <Link href="/contact">Contact Us</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
