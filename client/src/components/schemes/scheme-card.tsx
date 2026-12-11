import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, ExternalLink } from "lucide-react";
import type { GovernmentScheme } from "@/lib/types";

interface SchemeCardProps {
  scheme: GovernmentScheme;
  compact?: boolean;
}

export default function SchemeCard({ scheme, compact = false }: SchemeCardProps) {
  const getStatusColor = (status?: string) => {
    switch (status) {
      case "eligible":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "new":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case "eligible":
        return "Eligible";
      case "pending":
        return "Pending Review";
      case "new":
        return "New";
      default:
        return "Active";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "financial support":
        return "bg-green-50 border-green-200";
      case "insurance":
        return "bg-yellow-50 border-yellow-200";
      case "technical support":
        return "bg-blue-50 border-blue-200";
      case "sustainable farming":
        return "bg-purple-50 border-purple-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  const formatDeadline = (deadline?: string) => {
    if (!deadline) return "No deadline";
    const date = new Date(deadline);
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <Card 
      className={`${getCategoryColor(scheme.category)} transition-shadow hover:shadow-md`}
      data-testid={`scheme-card-${scheme.id}`}
    >
      <CardContent className={compact ? "p-4" : "p-6"}>
        <div className="flex items-start justify-between mb-3">
          <h4 className={`font-semibold text-gray-900 ${compact ? "text-base" : "text-lg"}`} data-testid={`scheme-title-${scheme.id}`}>
            {scheme.name}
          </h4>
          <Badge 
            className={getStatusColor(scheme.status)}
            data-testid={`scheme-status-${scheme.id}`}
          >
            {getStatusText(scheme.status)}
          </Badge>
        </div>
        
        <p className={`text-gray-600 mb-4 ${compact ? "text-sm" : ""}`} data-testid={`scheme-description-${scheme.id}`}>
          {scheme.description}
        </p>
        
        {!compact && (
          <>
            <div className="mb-4">
              <h5 className="text-sm font-medium text-gray-900 mb-1">Benefits:</h5>
              <p className="text-sm text-gray-600" data-testid={`scheme-benefits-${scheme.id}`}>
                {scheme.benefits}
              </p>
            </div>
            
            <div className="mb-4">
              <Badge variant="outline" className="text-xs">
                {scheme.category}
              </Badge>
              {scheme.targetGroup && (
                <Badge variant="outline" className="text-xs ml-2">
                  {scheme.targetGroup}
                </Badge>
              )}
            </div>
          </>
        )}
        
        <div className="flex items-center justify-between">
          <div className="flex items-center text-gray-500 text-sm" data-testid={`scheme-deadline-${scheme.id}`}>
            <Calendar className="h-4 w-4 mr-1" />
            <span>
              {scheme.applicationDeadline 
                ? `Deadline: ${formatDeadline(scheme.applicationDeadline)}`
                : "No deadline"
              }
            </span>
          </div>
          
          <div className="flex space-x-2">
            {compact && (
              <Button variant="outline" size="sm" data-testid={`button-view-details-${scheme.id}`}>
                View Details
              </Button>
            )}
            {scheme.applicationUrl && (
              <Button 
                size="sm"
                className={`${
                  scheme.status === "eligible" 
                    ? "bg-green-600 hover:bg-green-700" 
                    : scheme.status === "pending"
                    ? "bg-yellow-600 hover:bg-yellow-700"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
                onClick={() => window.open(scheme.applicationUrl, "_blank")}
                data-testid={`button-apply-${scheme.id}`}
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                {scheme.status === "eligible" 
                  ? "Apply Now" 
                  : scheme.status === "pending"
                  ? "Check Status"
                  : "Learn More"
                }
              </Button>
            )}
          </div>
        </div>
        
        {/* Eligibility preview for compact cards */}
        {compact && scheme.eligibilityCriteria && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <h6 className="text-xs font-medium text-gray-700 mb-1">Key Requirements:</h6>
            <div className="text-xs text-gray-600">
              {typeof scheme.eligibilityCriteria === 'object' && (
                <div className="space-y-1">
                  {scheme.eligibilityCriteria.maxFarmSize && (
                    <div>• Farm size ≤ {scheme.eligibilityCriteria.maxFarmSize} acres</div>
                  )}
                  {scheme.eligibilityCriteria.targetGroup && (
                    <div>• Target: {scheme.eligibilityCriteria.targetGroup}</div>
                  )}
                  {scheme.eligibilityCriteria.incomeLimit && (
                    <div>• Income limit applies</div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Full eligibility details for non-compact cards */}
        {!compact && scheme.eligibilityCriteria && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <h5 className="text-sm font-medium text-gray-900 mb-2">Eligibility Criteria:</h5>
            <div className="text-sm text-gray-600 space-y-1">
              {typeof scheme.eligibilityCriteria === 'object' && (
                <>
                  {scheme.eligibilityCriteria.maxFarmSize && (
                    <div data-testid={`scheme-criteria-farm-size-${scheme.id}`}>
                      • Maximum farm size: {scheme.eligibilityCriteria.maxFarmSize} acres
                    </div>
                  )}
                  {scheme.eligibilityCriteria.targetGroup && (
                    <div data-testid={`scheme-criteria-target-${scheme.id}`}>
                      • Target group: {scheme.eligibilityCriteria.targetGroup}
                    </div>
                  )}
                  {scheme.eligibilityCriteria.incomeLimit && (
                    <div data-testid={`scheme-criteria-income-${scheme.id}`}>
                      • Income limit: ₹{scheme.eligibilityCriteria.incomeLimit.toLocaleString()}
                    </div>
                  )}
                  {scheme.eligibilityCriteria.cropTypes && (
                    <div data-testid={`scheme-criteria-crops-${scheme.id}`}>
                      • Applicable crops: {Array.isArray(scheme.eligibilityCriteria.cropTypes) 
                        ? scheme.eligibilityCriteria.cropTypes.join(", ") 
                        : scheme.eligibilityCriteria.cropTypes}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
