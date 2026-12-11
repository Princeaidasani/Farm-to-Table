import { useQuery } from "@tanstack/react-query";
import type { DemandPrediction as DemandPredictionData, PricingSuggestion } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, TrendingUp, DollarSign, Star } from "lucide-react";
import DemandPrediction from "@/components/insights/demand-prediction";
import PricingCard from "@/components/insights/pricing-card";
import GradingCard from "@/components/insights/grading-card";
import DemandForecastChart from "@/components/insights/demand-forecast-chart";

export default function Insights() {
  const { data: demandPredictions, isLoading: loadingDemand } = useQuery<Record<string, DemandPredictionData>>({
    queryKey: ["/api/ai/demand-prediction"],
  });

  const { data: pricingSuggestions, isLoading: loadingPricing } = useQuery<Record<string, PricingSuggestion>>({
    queryKey: ["/api/ai/pricing-suggestions"],
  });

  return (
    <div className="min-h-screen bg-gray-50 py-8" data-testid="page-insights">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4" data-testid="text-insights-title">
            <Brain className="inline mr-3 text-farm-primary" />
            AI-Powered Farmer Dashboard
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto" data-testid="text-insights-description">
            Get real-time insights, demand predictions, and pricing recommendations powered by advanced AI
          </p>
        </div>

        {/* Crop Demand Forecast Chart - Full Width */}
        <div className="mb-8">
          <DemandForecastChart />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* AI Crop Demand Prediction */}
          <DemandPrediction 
            predictions={demandPredictions} 
            isLoading={loadingDemand} 
          />

          {/* Dynamic Pricing */}
          <PricingCard 
            suggestions={pricingSuggestions} 
            isLoading={loadingPricing} 
          />

          {/* Crop Grading */}
          <GradingCard />
        </div>

        {/* Analytics Summary */}
        <div className="mt-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5 text-farm-primary" />
                Profit Analytics Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-green-50 rounded-lg" data-testid="stat-monthly-revenue">
                  <div className="text-2xl font-bold text-green-600 mb-1">₹45,230</div>
                  <div className="text-sm text-gray-600">Monthly Revenue</div>
                  <div className="text-xs text-green-600 mt-1">+12% from last month</div>
                </div>
                
                <div className="text-center p-4 bg-blue-50 rounded-lg" data-testid="stat-crops-sold">
                  <div className="text-2xl font-bold text-blue-600 mb-1">1,247kg</div>
                  <div className="text-sm text-gray-600">Crops Sold</div>
                  <div className="text-xs text-blue-600 mt-1">Across 8 varieties</div>
                </div>
                
                <div className="text-center p-4 bg-purple-50 rounded-lg" data-testid="stat-profit-margin">
                  <div className="text-2xl font-bold text-purple-600 mb-1">24%</div>
                  <div className="text-sm text-gray-600">Avg Profit Margin</div>
                  <div className="text-xs text-purple-600 mt-1">Above market avg</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
