import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { MapPin, Star, Calendar, Users, TrendingUp, Shield, HeadphonesIcon, Award } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import Image from "next/image"

export default async function HomePage() {
  const supabase = await createClient()

  // Fetch featured destinations
  const { data: destinations } = await supabase
    .from("destinations")
    .select("*")
    .eq("featured", true)
    .limit(6)
    .order("created_at", { ascending: false })

  // Fetch featured packages
  const { data: packages } = await supabase
    .from("packages")
    .select("*, destinations(*)")
    .eq("featured", true)
    .limit(3)
    .order("created_at", { ascending: false })

  // Fetch featured reviews with user profiles
  const { data: reviews } = await supabase
    .from("reviews")
    .select(`
      *,
      profiles!reviews_user_id_fkey(
        full_name,
        avatar_url
      )
    `)
    .eq("featured", true)
    .eq("verified", true)
    .limit(3)
    .order("created_at", { ascending: false })

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-[600px] lg:h-[700px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-secondary/20" />
        <Image
          src="/tropical-beach-paradise-sunset.jpg"
          alt="Hero background"
          fill
          className="object-cover opacity-20"
          priority
        />
        <div className="relative z-10 container mx-auto px-4 text-center space-y-6">
          <Badge className="mb-4" variant="secondary">
            Your Dream Vacation Awaits
          </Badge>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-balance">
            Explore the World
            <br />
            <span className="text-primary">Create Memories</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            Discover breathtaking destinations, customize your perfect getaway, and embark on unforgettable adventures
            with our expertly curated travel experiences.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button size="lg" asChild>
              <Link href="/packages">Browse Packages</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/destinations">Explore Destinations</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Search Bar Section */}
      <section className="py-8 bg-background border-b">
        <div className="container mx-auto px-4">
          <Card className="shadow-lg">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Destination</label>
                  <input
                    type="text"
                    placeholder="Where to?"
                    className="w-full px-4 py-2 rounded-md border bg-background"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Check In</label>
                  <input type="date" className="w-full px-4 py-2 rounded-md border bg-background" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Check Out</label>
                  <input type="date" className="w-full px-4 py-2 rounded-md border bg-background" />
                </div>
                <div className="flex items-end">
                  <Button className="w-full">Search</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4" variant="outline">
              Popular Destinations
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Discover Amazing Places</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Explore our handpicked destinations that offer unique experiences and unforgettable memories
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations?.map((destination) => (
              <Link key={destination.id} href={`/destinations/${destination.id}`}>
                <Card className="overflow-hidden hover:shadow-xl transition-shadow group">
                  <div className="relative h-64 overflow-hidden">
                    <Image
                      src={destination.image_url || "/placeholder.svg?height=256&width=384"}
                      alt={destination.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="flex items-center gap-2 text-white mb-2">
                        <MapPin className="h-4 w-4" />
                        <span className="text-sm font-medium">{destination.country}</span>
                      </div>
                      <h3 className="text-2xl font-bold text-white">{destination.name}</h3>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground line-clamp-2">{destination.short_description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button variant="outline" size="lg" asChild>
              <Link href="/destinations">View All Destinations</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Packages */}
      {packages && packages.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <Badge className="mb-4" variant="outline">
                Best Deals
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Travel Packages</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Exclusive packages designed to give you the best value and unforgettable experiences
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <Link key={pkg.id} href={`/packages/${pkg.id}`}>
                  <Card className="overflow-hidden hover:shadow-xl transition-shadow h-full">
                    <div className="relative h-56">
                      <Image
                        src={pkg.images?.[0] || "/placeholder.svg?height=224&width=384"}
                        alt={pkg.name}
                        fill
                        className="object-cover"
                      />
                      {pkg.discount_price && (
                        <Badge className="absolute top-4 right-4 bg-destructive">
                          Save ${(Number(pkg.price) - Number(pkg.discount_price)).toFixed(0)}
                        </Badge>
                      )}
                    </div>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <MapPin className="h-4 w-4" />
                        <span>{pkg.destinations?.name}</span>
                      </div>
                      <h3 className="text-xl font-bold mb-2">{pkg.name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{pkg.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {pkg.duration_days}D/{pkg.duration_nights}N
                          </span>
                        </div>
                        <div className="text-right">
                          {pkg.discount_price ? (
                            <>
                              <div className="text-sm text-muted-foreground line-through">${pkg.price}</div>
                              <div className="text-lg font-bold text-primary">${pkg.discount_price}</div>
                            </>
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

            <div className="text-center mt-8">
              <Button size="lg" asChild>
                <Link href="/packages">View All Packages</Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Wanderlust?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We're committed to making your travel dreams come true with exceptional service and experiences
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Best Price Guarantee</h3>
              <p className="text-sm text-muted-foreground">
                We offer competitive prices and exclusive deals you won't find anywhere else
              </p>
            </Card>

            <Card className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Secure Booking</h3>
              <p className="text-sm text-muted-foreground">
                Your personal information and payments are protected with enterprise-grade security
              </p>
            </Card>

            <Card className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <HeadphonesIcon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">24/7 Support</h3>
              <p className="text-sm text-muted-foreground">
                Our dedicated concierge team is always available to assist you during your journey
              </p>
            </Card>

            <Card className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Award className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Expert Guidance</h3>
              <p className="text-sm text-muted-foreground">
                Benefit from our years of experience and local knowledge for authentic experiences
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {reviews && reviews.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <Badge className="mb-4" variant="outline">
                Testimonials
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">What Our Travelers Say</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Real stories from real travelers who experienced unforgettable adventures with us
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((review) => (
                <Card key={review.id} className="p-6">
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < review.rating ? "fill-primary text-primary" : "text-muted"}`}
                      />
                    ))}
                  </div>
                  <h3 className="font-semibold mb-2">{review.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-4">{review.comment}</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">{review.profiles?.full_name || "Anonymous"}</div>
                      <div className="text-xs text-muted-foreground">Verified Traveler</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Start Your Adventure?</h2>
          <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of satisfied travelers who have discovered their dream destinations with Wanderlust
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" asChild>
              <Link href="/packages">Explore Packages</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="bg-transparent border-primary-foreground hover:bg-primary-foreground/10"
              asChild
            >
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
