import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { TrendingUp, TrendingDown, Minus, Target } from "lucide-react";

interface CropDemandData {
  crop: string;
  currentDemand: number;
  predictedDemand: number;
  trend: "up" | "down" | "stable";
  percentage: number;
  confidence: number;
  timeframe: string;
  recommendedAction: "plant" | "wait" | "sell";
}

const getTrendIcon = (trend: string) => {
  switch (trend) {
    case "up":
      return <TrendingUp className="h-4 w-4 text-green-600" />;
    case "down":
      return <TrendingDown className="h-4 w-4 text-red-600" />;
    default:
      return <Minus className="h-4 w-4 text-gray-600" />;
  }
};

const getTrendColor = (trend: string) => {
  switch (trend) {
    case "up":
      return "#16a34a";
    case "down":
      return "#dc2626";
    default:
      return "#6b7280";
  }
};

const getActionBadge = (action: string) => {
  const styles = {
    plant: "bg-green-100 text-green-800 border-green-300",
    wait: "bg-yellow-100 text-yellow-800 border-yellow-300",
    sell: "bg-blue-100 text-blue-800 border-blue-300"
  };
  
  return (
    <Badge className={styles[action as keyof typeof styles] || styles.wait}>
      {action.toUpperCase()}
    </Badge>
  );
};

export default function DemandForecastChart() {
  const { data: demandData, isLoading } = useQuery({
    queryKey: ["/api/ai/crop-demand-forecast"],
    queryFn: async () => {
      const response = await fetch("/api/ai/crop-demand-forecast");
      if (!response.ok) throw new Error("Failed to fetch demand forecast");
      return response.json() as Promise<CropDemandData[]>;
    },
  });

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
        <CardHeader>
          <CardTitle className="flex items-center">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mr-3">
              <Target className="text-blue-600 h-6 w-6" />
            </div>
            Crop Demand Forecast
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-64 bg-gray-100 rounded-lg animate-pulse"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const chartData = demandData?.map(item => ({
    name: item.crop,
    current: item.currentDemand,
    predicted: item.predictedDemand,
    trend: item.trend,
    percentage: item.percentage
  })) || [];

  // Sort by predicted demand for better ranking
  const sortedData = [...(demandData || [])].sort((a, b) => b.predictedDemand - a.predictedDemand);

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100" data-testid="card-demand-forecast">
      <CardHeader>
        <CardTitle className="flex items-center">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mr-3">
            <Target className="text-blue-600 h-6 w-6" />
          </div>
          Crop Demand Forecast
        </CardTitle>
        <CardDescription>
          AI-powered demand prediction to help you choose the most profitable crops
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Chart */}
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    `${value}%`, 
                    name === 'current' ? 'Current Demand' : 'Predicted Demand'
                  ]}
                  labelFormatter={(label) => `Crop: ${label}`}
                />
                <Bar dataKey="current" fill="#94a3b8" name="current" />
                <Bar dataKey="predicted" name="predicted">
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getTrendColor(entry.trend)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Crop Recommendations */}
          <div>
            <h4 className="text-lg font-semibold mb-3">Top Recommended Crops</h4>
            <div className="grid gap-3" data-testid="crop-recommendations">
              {sortedData.slice(0, 5).map((crop, index) => (
                <div 
                  key={crop.crop} 
                  className="flex items-center justify-between p-3 bg-white rounded-lg border shadow-sm"
                  data-testid={`recommendation-${crop.crop}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full text-sm font-bold text-blue-600">
                      {index + 1}
                    </div>
                    <div>
                      <h5 className="font-medium capitalize">{crop.crop}</h5>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        {getTrendIcon(crop.trend)}
                        <span>{crop.percentage}% {crop.trend === "up" ? "increase" : crop.trend === "down" ? "decrease" : "stable"}</span>
                        <span>•</span>
                        <span>{crop.timeframe}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="font-semibold text-blue-600">
                        {crop.predictedDemand}%
                      </div>
                      <div className="text-xs text-gray-500">
                        {crop.confidence}% confidence
                      </div>
                    </div>
                    {getActionBadge(crop.recommendedAction)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Insights */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">💡 Key Insights</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• <strong>{sortedData[0]?.crop}</strong> shows highest demand potential with {sortedData[0]?.percentage}% growth</li>
              <li>• Consider diversifying with top 3 crops to minimize risk</li>
              <li>• Market trends updated based on seasonal patterns and consumer behavior</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}