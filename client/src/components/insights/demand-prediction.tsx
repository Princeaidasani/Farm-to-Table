import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { DemandPrediction } from "@/lib/types";

interface DemandPredictionProps {
  predictions?: Record<string, DemandPrediction>;
  isLoading: boolean;
}

export default function DemandPrediction({ predictions, isLoading }: DemandPredictionProps) {
  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
        <CardHeader>
          <CardTitle className="flex items-center">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mr-3">
              <TrendingUp className="text-blue-600 h-6 w-6" />
            </div>
            Demand Prediction
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white p-3 rounded-lg animate-pulse">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const crops = [
    { name: "Tomatoes", icon: "🍅", key: "tomatoes" },
    { name: "Potatoes", icon: "🥔", key: "potatoes" },
    { name: "Onions", icon: "🧅", key: "onions" }
  ];

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up": return <TrendingUp className="h-4 w-4 text-green-600" />;
      case "down": return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "up": return "text-green-600";
      case "down": return "text-red-600";
      default: return "text-gray-600";
    }
  };

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100" data-testid="card-demand-prediction">
      <CardHeader>
        <CardTitle className="flex items-center">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mr-3">
            <TrendingUp className="text-blue-600 h-6 w-6" />
          </div>
          Demand Prediction
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {crops.map((crop) => {
            const prediction = predictions?.[crop.key] || {
              trend: "stable",
              percentage: 0,
              timeframe: "Next 7 days"
            };
            
            return (
              <div 
                key={crop.key} 
                className="flex justify-between items-center p-3 bg-white rounded-lg"
                data-testid={`prediction-${crop.key}`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{crop.icon}</span>
                  <span className="font-medium">{crop.name}</span>
                </div>
                <div className="text-right">
                  <div className={`font-semibold flex items-center ${getTrendColor(prediction.trend)}`}>
                    {getTrendIcon(prediction.trend)}
                    <span className="ml-1" data-testid={`prediction-change-${crop.key}`}>
                      {prediction.trend === "up" ? "↑" : prediction.trend === "down" ? "↓" : "="} {prediction.percentage}%
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">{prediction.timeframe}</div>
                </div>
              </div>
            );
          })}
        </div>
        
        <Button 
          className="w-full mt-4 bg-blue-600 text-white hover:bg-blue-700"
          data-testid="button-detailed-analysis"
        >
          View Detailed Analysis
        </Button>
      </CardContent>
    </Card>
  );
}
