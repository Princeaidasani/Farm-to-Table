import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { GovernmentScheme } from "@/lib/types";

interface EligibilityCheckerProps {
  onEligibilityCheck: (schemes: GovernmentScheme[]) => void;
}

export default function EligibilityChecker({ onEligibilityCheck }: EligibilityCheckerProps) {
  const [farmSize, setFarmSize] = useState("");
  const [income, setIncome] = useState("");
  const [cropType, setCropType] = useState("");
  const { toast } = useToast();

  const checkEligibilityMutation = useMutation({
    mutationFn: async (data: { farmSize: number; income: string; cropType: string }) => {
      const response = await fetch("/api/schemes/eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to check eligibility");
      return response.json() as Promise<GovernmentScheme[]>;
    },
    onSuccess: (schemes) => {
      onEligibilityCheck(schemes);
      toast({
        title: "Eligibility Check Complete",
        description: `Found ${schemes.length} eligible schemes for you.`,
      });
    },
    onError: () => {
      toast({
        title: "Eligibility Check Failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!farmSize || !income || !cropType) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields to check eligibility.",
        variant: "destructive",
      });
      return;
    }

    checkEligibilityMutation.mutate({
      farmSize: parseFloat(farmSize),
      income,
      cropType,
    });
  };

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100" data-testid="card-eligibility-checker">
      <CardHeader>
        <CardTitle className="flex items-center">
          <CheckCircle className="text-blue-600 mr-3 h-6 w-6" />
          Check Eligibility
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" data-testid="form-eligibility">
          <div>
            <Label htmlFor="farm-size" className="block text-sm font-medium text-gray-700 mb-2">
              Farm Size (in acres)
            </Label>
            <Input
              id="farm-size"
              type="number"
              placeholder="Enter farm size"
              value={farmSize}
              onChange={(e) => setFarmSize(e.target.value)}
              className="w-full"
              step="0.1"
              min="0"
              data-testid="input-farm-size"
            />
          </div>
          
          <div>
            <Label htmlFor="annual-income" className="block text-sm font-medium text-gray-700 mb-2">
              Annual Income
            </Label>
            <Select value={income} onValueChange={setIncome}>
              <SelectTrigger id="annual-income" data-testid="select-income">
                <SelectValue placeholder="Select annual income" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Below ₹2 Lakhs">Below ₹2 Lakhs</SelectItem>
                <SelectItem value="₹2-5 Lakhs">₹2-5 Lakhs</SelectItem>
                <SelectItem value="₹5-10 Lakhs">₹5-10 Lakhs</SelectItem>
                <SelectItem value="Above ₹10 Lakhs">Above ₹10 Lakhs</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="crop-type" className="block text-sm font-medium text-gray-700 mb-2">
              Crop Type
            </Label>
            <Select value={cropType} onValueChange={setCropType}>
              <SelectTrigger id="crop-type" data-testid="select-crop-type">
                <SelectValue placeholder="Select crop type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Food Grains">Food Grains</SelectItem>
                <SelectItem value="Cash Crops">Cash Crops</SelectItem>
                <SelectItem value="Horticulture">Horticulture</SelectItem>
                <SelectItem value="Mixed Farming">Mixed Farming</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <Button 
            type="submit" 
            className="w-full bg-blue-600 text-white hover:bg-blue-700"
            disabled={checkEligibilityMutation.isPending}
            data-testid="button-check-eligibility"
          >
            <i className="fas fa-search mr-2"></i>
            {checkEligibilityMutation.isPending ? "Checking..." : "Check Eligible Schemes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
