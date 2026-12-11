import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Star, ShoppingCart, Heart } from "lucide-react";
import CropCard from "@/components/marketplace/crop-card";
import type { CropWithFarmer } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export default function Marketplace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedLocation, setSelectedLocation] = useState("All Locations");
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const { data: crops, isLoading, error } = useQuery({
    queryKey: ["/api/crops", searchQuery, selectedCategory, selectedLocation],
    queryFn: async ({ queryKey }) => {
      const [_, search, category, location] = queryKey;
      const params = new URLSearchParams();
      
      if (search) params.append("search", search as string);
      if (category && category !== "All Categories") params.append("category", category as string);
      if (location && location !== "All Locations") params.append("location", location as string);
      
      const response = await fetch(`/api/crops?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch crops");
      return response.json() as Promise<CropWithFarmer[]>;
    },
  });

  const categories = [
    "All Categories",
    "Vegetables",
    "Fruits",
    "Grains",
    "Pulses",
    "Spices"
  ];

  const locations = [
    "All Locations",
    "Within 50km",
    "Within 100km",
    "Within 200km"
  ];

  const toggleWishlist = (cropId: string) => {
    setWishlist(prev => {
      const newWishlist = new Set(prev);
      if (newWishlist.has(cropId)) {
        newWishlist.delete(cropId);
        toast({ title: "Removed from wishlist" });
      } else {
        newWishlist.add(cropId);
        toast({ title: "Added to wishlist" });
      }
      return newWishlist;
    });
  };

  const addToCart = (crop: CropWithFarmer) => {
    // In a real app, this would add to cart state or API
    toast({
      title: "Added to cart",
      description: `${crop.name} by ${crop.farmer?.fullName}`,
    });
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8" data-testid="page-marketplace-error">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <div className="text-center text-red-600">
              <h2 className="text-xl font-semibold mb-2">Error Loading Marketplace</h2>
              <p className="text-sm">Please try again later.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8" data-testid="page-marketplace">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4" data-testid="text-marketplace-title">
            <i className="fas fa-store text-farm-primary mr-3"></i>
            Marketplace
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto" data-testid="text-marketplace-description">
            Connect directly with verified farmers and buyers. Get fresh produce at fair prices.
          </p>
        </div>

        {/* Search and Filter Bar */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    type="text"
                    placeholder="Search crops, farmers, or locations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-crops"
                  />
                </div>
              </div>
              
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger data-testid="select-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger data-testid="select-location">
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  {locations.map((location) => (
                    <SelectItem key={location} value={location}>
                      {location}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Crops Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="overflow-hidden" data-testid={`skeleton-crop-${i}`}>
                <div className="w-full h-48 bg-gray-200 animate-pulse" />
                <CardContent className="p-6">
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-200 rounded animate-pulse" />
                    <div className="h-3 bg-gray-200 rounded w-3/4 animate-pulse" />
                    <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : crops && crops.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="crops-grid">
            {crops.map((crop) => (
              <CropCard
                key={crop.id}
                crop={crop}
                isInWishlist={wishlist.has(crop.id)}
                onToggleWishlist={() => toggleWishlist(crop.id)}
                onAddToCart={() => addToCart(crop)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12" data-testid="no-crops-message">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No crops found</h3>
              <p className="text-gray-600 mb-4">
                Try adjusting your search criteria or check back later for new listings.
              </p>
              <Button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All Categories");
                  setSelectedLocation("All Locations");
                }}
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
