import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Landmark, CheckCircle, Bell } from "lucide-react";
import EligibilityChecker from "@/components/schemes/eligibility-checker";
import SchemeCard from "@/components/schemes/scheme-card";
import type { GovernmentScheme } from "@/lib/types";

export default function Schemes() {
  const [eligibleSchemes, setEligibleSchemes] = useState<GovernmentScheme[]>([]);

  const { data: allSchemes, isLoading } = useQuery({
    queryKey: ["/api/schemes"],
    queryFn: async () => {
      const response = await fetch("/api/schemes");
      if (!response.ok) throw new Error("Failed to fetch schemes");
      return response.json() as Promise<GovernmentScheme[]>;
    },
  });

  const handleEligibilityCheck = (schemes: GovernmentScheme[]) => {
    setEligibleSchemes(schemes);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8" data-testid="page-schemes-loading">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="h-8 bg-gray-200 rounded mx-auto mb-4 w-96 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded mx-auto w-64 animate-pulse"></div>
          </div>
          <div className="grid lg:grid-cols-2 gap-8">
            <Card>
              <CardContent className="p-8">
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-12 bg-gray-200 rounded animate-pulse"></div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <div className="space-y-6">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-200 rounded mb-2 animate-pulse"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const latestSchemes = allSchemes?.slice(0, 3) || [];
  const displaySchemes = eligibleSchemes.length > 0 ? eligibleSchemes : latestSchemes;

  return (
    <div className="min-h-screen bg-gray-50 py-8" data-testid="page-schemes">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4" data-testid="text-schemes-title">
            <Landmark className="inline mr-3 text-farm-primary" />
            Government Schemes
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto" data-testid="text-schemes-description">
            Access government subsidies, insurance, and training programs. Never miss an opportunity.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Eligibility Checker */}
          <EligibilityChecker onEligibilityCheck={handleEligibilityCheck} />

          {/* Recent/Eligible Schemes */}
          <div className="space-y-6">
            <h3 className="text-2xl font-semibold text-gray-900" data-testid="text-opportunities-title">
              <Bell className="inline mr-3 text-farm-accent" />
              {eligibleSchemes.length > 0 ? "Eligible Schemes" : "Latest Opportunities"}
            </h3>
            
            {displaySchemes.length > 0 ? (
              <div className="space-y-4" data-testid="schemes-list">
                {displaySchemes.map((scheme) => (
                  <SchemeCard key={scheme.id} scheme={scheme} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="text-gray-500 mb-4">
                    <Landmark className="h-12 w-12 mx-auto mb-2" />
                    <p>No schemes available at the moment.</p>
                    <p className="text-sm">Check back later for new opportunities.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* All Schemes Grid */}
        {allSchemes && allSchemes.length > 3 && (
          <div className="mt-12">
            <h3 className="text-2xl font-semibold text-gray-900 mb-6" data-testid="text-all-schemes-title">
              All Available Schemes
            </h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="all-schemes-grid">
              {allSchemes.map((scheme) => (
                <SchemeCard key={scheme.id} scheme={scheme} compact />
              ))}
            </div>
          </div>
        )}

        {/* Statistics */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-farm-primary mb-1" data-testid="stat-active-schemes">
                {allSchemes?.length || 0}
              </div>
              <div className="text-sm text-gray-600">Active Schemes</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-blue-600 mb-1" data-testid="stat-beneficiaries">
                50K+
              </div>
              <div className="text-sm text-gray-600">Farmers Benefited</div>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-green-600 mb-1" data-testid="stat-support-value">
                ₹100Cr+
              </div>
              <div className="text-sm text-gray-600">Support Provided</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
