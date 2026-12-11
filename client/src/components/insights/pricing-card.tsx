import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DollarSign } from "lucide-react";
import type { PricingSuggestion } from "@/lib/types";

interface PricingCardProps {
  suggestions?: Record<string, PricingSuggestion>;
  isLoading: boolean;
}

export default function PricingCard({ suggestions, isLoading }: PricingCardProps) {
  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-green-50 to-white border-green-100">
        <CardHeader>
          <CardTitle className="flex items-center">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mr-3">
              <DollarSign className="text-green-600 h-6 w-6" />
            </div>
            Smart Pricing
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="bg-white p-4 rounded-lg animate-pulse">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getSuggestionBadge = (suggestion: string) => {
    switch (suggestion) {
      case "optimal":
        return <Badge className="bg-green-100 text-green-700">Optimal</Badge>;
      case "wait":
        return <Badge className="bg-yellow-100 text-yellow-700">Wait</Badge>;
      case "sell_now":
        return <Badge className="bg-red-100 text-red-700">Sell Now</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const crops = [
    { name: "Tomatoes", unit: "1kg", key: "tomatoes" },
    { name: "Onions", unit: "1kg", key: "onions" }
  ];

  return (
    <Card className="bg-gradient-to-br from-green-50 to-white border-green-100" data-testid="card-smart-pricing">
      <CardHeader>
        <CardTitle className="flex items-center">
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mr-3">
            <DollarSign className="text-green-600 h-6 w-6" />
          </div>
          Smart Pricing
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {crops.map((crop) => {
            const suggestion = suggestions?.[crop.key];
            if (!suggestion) return null;
            
            return (
              <div key={crop.key} className="bg-white p-4 rounded-lg" data-testid={`pricing-${crop.key}`}>
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium">{crop.name} ({crop.unit})</span>
                  {getSuggestionBadge(suggestion.suggestion)}
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-2xl font-bold text-green-600" data-testid={`price-current-${crop.key}`}>
                    ₹{suggestion.currentPrice}
                  </span>
                  <span className="text-sm text-gray-500">
                    Market: ₹{suggestion.marketPrice}
                  </span>
                </div>
                <div className="text-xs text-gray-600 mb-2" data-testid={`price-change-${crop.key}`}>
                  {suggestion.change > 0 ? "+" : ""}{suggestion.change}% vs market
                </div>
                <p className="text-xs text-gray-700" data-testid={`price-recommendation-${crop.key}`}>
                  {suggestion.recommendation}
                </p>
                {suggestion.waitDays && (
                  <p className="text-xs text-yellow-600 mt-1">
                    Wait {suggestion.waitDays} days for +{Math.abs(suggestion.change)}% better price
                  </p>
                )}
              </div>
            );
          })}
        </div>
        
        <Button 
          className="w-full mt-4 bg-green-600 text-white hover:bg-green-700"
          data-testid="button-update-prices"
        >
          Update My Prices
        </Button>
      </CardContent>
    </Card>
  );
}
