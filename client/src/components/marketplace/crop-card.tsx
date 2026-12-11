import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, ShoppingCart, Heart } from "lucide-react";
import type { CropWithFarmer } from "@/lib/types";

interface CropCardProps {
  crop: CropWithFarmer;
  isInWishlist: boolean;
  onToggleWishlist: () => void;
  onAddToCart: () => void;
}

export default function CropCard({ crop, isInWishlist, onToggleWishlist, onAddToCart }: CropCardProps) {
  const getGradeColor = (grade?: string) => {
    switch (grade) {
      case "A": return "bg-green-100 text-green-700";
      case "B+": return "bg-yellow-100 text-yellow-700";
      case "B": return "bg-orange-100 text-orange-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  // Use placeholder image if no images are available
  const imageUrl = crop.images && crop.images.length > 0 
    ? crop.images[0] 
    : crop.name.toLowerCase().includes('tomato')
      ? 'https://images.unsplash.com/photo-1546470427-27690f468941?w=400&h=200&fit=crop'
      : crop.name.toLowerCase().includes('onion')
      ? 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=200&fit=crop'
      : 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=200&fit=crop';

  return (
    <Card 
      className="overflow-hidden hover:shadow-lg transition-shadow" 
      data-testid={`crop-card-${crop.id}`}
    >
      <img 
        src={imageUrl}
        alt={`${crop.name} from ${crop.farmer?.fullName || 'farmer'}`}
        className="w-full h-48 object-cover"
        data-testid={`img-crop-${crop.id}`}
      />
      
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-semibold text-gray-900" data-testid={`text-crop-name-${crop.id}`}>
            {crop.name}
          </h3>
          {crop.grade && (
            <Badge className={getGradeColor(crop.grade)} data-testid={`badge-grade-${crop.id}`}>
              Grade {crop.grade}
            </Badge>
          )}
        </div>
        
        {crop.farmer && (
          <div className="flex items-center text-gray-600 mb-3">
            <i className="fas fa-user mr-2"></i>
            <span data-testid={`text-farmer-name-${crop.id}`}>{crop.farmer.fullName}</span>
            {crop.farmer.rating && (
              <div className="flex items-center ml-3">
                <Star className="h-4 w-4 text-yellow-500 mr-1 fill-current" />
                <span data-testid={`text-farmer-rating-${crop.id}`}>{crop.farmer.rating}</span>
              </div>
            )}
          </div>
        )}
        
        {crop.location && (
          <div className="flex items-center text-gray-600 mb-4">
            <MapPin className="h-4 w-4 mr-2" />
            <span data-testid={`text-crop-location-${crop.id}`}>{crop.location}</span>
          </div>
        )}
        
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-2xl font-bold text-farm-primary" data-testid={`text-crop-price-${crop.id}`}>
              ₹{crop.pricePerUnit}
            </span>
            <span className="text-gray-500 ml-1">/{crop.unit}</span>
          </div>
          <span className="text-sm text-gray-600" data-testid={`text-crop-quantity-${crop.id}`}>
            {crop.quantity}{crop.unit} available
          </span>
        </div>
        
        {crop.isOrganic && (
          <Badge variant="outline" className="mb-4 text-green-600 border-green-600">
            <i className="fas fa-leaf mr-1"></i>
            Organic
          </Badge>
        )}
        
        <div className="flex space-x-3">
          <Button 
            className="flex-1 bg-farm-primary text-white hover:bg-farm-secondary"
            onClick={onAddToCart}
            data-testid={`button-add-to-cart-${crop.id}`}
          >
            <ShoppingCart className="mr-1 h-4 w-4" />
            Add to Cart
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={onToggleWishlist}
            className={`${isInWishlist ? 'text-red-500 border-red-500' : 'border-gray-300'}`}
            data-testid={`button-wishlist-${crop.id}`}
          >
            <Heart className={`h-4 w-4 ${isInWishlist ? 'fill-current' : ''}`} />
          </Button>
        </div>
        
        {crop.description && (
          <p className="text-sm text-gray-600 mt-3" data-testid={`text-crop-description-${crop.id}`}>
            {crop.description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
