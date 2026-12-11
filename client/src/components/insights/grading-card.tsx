import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Camera, Upload } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { CropGrading } from "@/lib/types";

export default function GradingCard() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [grading, setGrading] = useState<CropGrading | null>(null);
  const { toast } = useToast();

  const gradingMutation = useMutation({
    mutationFn: async (imageData: string) => {
      const response = await fetch("/api/ai/grade-crop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageData, cropType: "tomato" }),
      });
      if (!response.ok) throw new Error("Failed to grade crop");
      return response.json();
    },
    onSuccess: (data) => {
      setGrading(data);
      toast({ title: "Crop graded successfully!" });
    },
    onError: () => {
      toast({
        title: "Grading failed",
        description: "Please try again with a clearer image",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleGradeCrop = () => {
    if (!selectedFile) {
      toast({
        title: "No image selected",
        description: "Please select an image to grade",
        variant: "destructive",
      });
      return;
    }

    // In a real app, you would convert the file to base64
    const reader = new FileReader();
    reader.onload = () => {
      const imageData = reader.result as string;
      gradingMutation.mutate(imageData);
    };
    reader.readAsDataURL(selectedFile);
  };

  const renderStars = (score: number) => {
    const stars = [];
    const fullStars = Math.floor(score);
    const hasHalfStar = score % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="h-4 w-4 text-yellow-500 fill-current" />);
    }

    if (hasHalfStar) {
      stars.push(<Star key="half" className="h-4 w-4 text-yellow-500 fill-current opacity-50" />);
    }

    const emptyStars = 5 - Math.ceil(score);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="h-4 w-4 text-gray-300" />);
    }

    return stars;
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "A": return "text-green-600";
      case "B+": return "text-yellow-600";
      case "B": return "text-orange-600";
      default: return "text-gray-600";
    }
  };

  return (
    <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100" data-testid="card-crop-grading">
      <CardHeader>
        <CardTitle className="flex items-center">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mr-3">
            <Star className="text-purple-600 h-6 w-6" />
          </div>
          AI Crop Grading
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* File Upload */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              id="crop-image-upload"
              data-testid="input-crop-image"
            />
            <label htmlFor="crop-image-upload" className="cursor-pointer">
              <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">
                {selectedFile ? selectedFile.name : "Upload crop image for grading"}
              </p>
            </label>
          </div>

          {/* Current Grading Results */}
          {grading ? (
            <div className="bg-white p-4 rounded-lg" data-testid="grading-results">
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium">Quality Grade</span>
                <div className="flex items-center space-x-2">
                  <div className="flex">{renderStars(grading.score)}</div>
                  <span className={`text-lg font-bold ${getGradeColor(grading.grade)}`} data-testid="grading-score">
                    Grade {grading.grade}
                  </span>
                </div>
              </div>
              <div className="text-sm text-gray-600 space-y-1 mb-3">
                <div data-testid="grading-size">• Size: {grading.metrics.size}</div>
                <div data-testid="grading-color">• Color: {grading.metrics.color}</div>
                <div data-testid="grading-blemishes">• Blemishes: {grading.metrics.blemishes}</div>
              </div>
              {grading.recommendations && (
                <div className="text-sm text-gray-700">
                  <strong>Recommendations:</strong>
                  <ul className="mt-1 space-y-1">
                    {grading.recommendations.map((rec, index) => (
                      <li key={index} className="text-xs" data-testid={`recommendation-${index}`}>
                        • {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white p-4 rounded-lg">
              <img
                src="https://images.unsplash.com/photo-1546470427-27690f468941?w=400&h=200&fit=crop"
                alt="Sample tomatoes for grading"
                className="w-full h-32 object-cover rounded-lg mb-3"
                data-testid="img-sample-crop"
              />
              <div className="text-center text-gray-500">
                <p className="text-sm">Upload your crop image to get AI-powered quality assessment</p>
              </div>
            </div>
          )}
        </div>
        
        <Button 
          className="w-full mt-4 bg-purple-600 text-white hover:bg-purple-700"
          onClick={handleGradeCrop}
          disabled={!selectedFile || gradingMutation.isPending}
          data-testid="button-grade-crop"
        >
          <Camera className="mr-2 h-4 w-4" />
          {gradingMutation.isPending ? "Grading..." : "Grade Crop"}
        </Button>
      </CardContent>
    </Card>
  );
}
