"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { MapPin, Clock, DollarSign, Users, Search, SlidersHorizontal } from "lucide-react"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import Image from "next/image"

interface Activity {
  id: string
  name: string
  description: string
  category: string
  duration: string
  price: number
  max_participants: number
  images: string[]
  featured: boolean
  destinations: {
    name: string
    country: string
  } | null
}

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [filteredActivities, setFilteredActivities] = useState<Activity[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [priceRange, setPriceRange] = useState<string>("all")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchActivities() {
      const supabase = createClient()
      const { data } = await supabase
        .from("activities")
        .select("*, destinations(name, country)")
        .order("featured", { ascending: false })

      if (data) {
        setActivities(data as Activity[])
        setFilteredActivities(data as Activity[])
      }
      setIsLoading(false)
    }
    fetchActivities()
  }, [])

  useEffect(() => {
    let filtered = [...activities]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (activity) =>
          activity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          activity.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          activity.category.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter((activity) => activity.category === selectedCategory)
    }

    // Price range filter
    if (priceRange !== "all") {
      switch (priceRange) {
        case "0-50":
          filtered = filtered.filter((activity) => activity.price <= 50)
          break
        case "50-100":
          filtered = filtered.filter((activity) => activity.price > 50 && activity.price <= 100)
          break
        case "100-200":
          filtered = filtered.filter((activity) => activity.price > 100 && activity.price <= 200)
          break
        case "200+":
          filtered = filtered.filter((activity) => activity.price > 200)
          break
      }
    }

    setFilteredActivities(filtered)
  }, [searchTerm, selectedCategory, priceRange, activities])

  const categories = [...new Set(activities.map((a) => a.category).filter(Boolean))]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <Badge variant="secondary">Adventures Await</Badge>
            <h1 className="text-4xl md:text-5xl font-bold">Discover Activities & Experiences</h1>
            <p className="text-lg text-muted-foreground">
              Find and book unique activities, tours, and experiences at your destination
            </p>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      <section className="py-8 bg-muted/30 border-b sticky top-16 z-40">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative md:col-span-2">
              <input
                type="text"
                placeholder="Search activities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 rounded-md border bg-background pl-10"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>

            {/* Category Filter */}
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  <SelectValue placeholder="Category" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Price Range Filter */}
            <Select value={priceRange} onValueChange={setPriceRange}>
              <SelectTrigger>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  <SelectValue placeholder="Price Range" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Prices</SelectItem>
                <SelectItem value="0-50">$0 - $50</SelectItem>
                <SelectItem value="50-100">$50 - $100</SelectItem>
                <SelectItem value="100-200">$100 - $200</SelectItem>
                <SelectItem value="200+">$200+</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Activities Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading activities...</p>
            </div>
          ) : filteredActivities.length > 0 ? (
            <>
              <div className="mb-6">
                <p className="text-sm text-muted-foreground">
                  Showing {filteredActivities.length} of {activities.length} activities
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredActivities.map((activity) => (
                  <Link key={activity.id} href={`/activities/${activity.id}`}>
                    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group h-full">
                      <div className="relative h-56 overflow-hidden">
                        <Image
                          src={activity.images?.[0] || "/placeholder.svg?height=224&width=384"}
                          alt={activity.name}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        {activity.featured && <Badge className="absolute top-3 right-3 bg-primary">Featured</Badge>}
                        {activity.category && <Badge className="absolute top-3 left-3">{activity.category}</Badge>}
                      </div>
                      <CardContent className="p-6 space-y-3">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span>
                            {activity.destinations?.name}, {activity.destinations?.country}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold group-hover:text-primary transition-colors">
                          {activity.name}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-2">{activity.description}</p>
                        <div className="flex items-center justify-between pt-2">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{activity.duration}</span>
                            </div>
                            {activity.max_participants && (
                              <div className="flex items-center gap-1">
                                <Users className="h-4 w-4" />
                                <span>Max {activity.max_participants}</span>
                              </div>
                            )}
                          </div>
                          <div className="text-xl font-bold text-primary">${activity.price}</div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No activities found matching your criteria.</p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("")
                  setSelectedCategory("all")
                  setPriceRange("all")
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
