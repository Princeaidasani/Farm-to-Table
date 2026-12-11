import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertCropSchema, type InsertCrop } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Plus, Upload } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import type { z } from "zod";

type InsertCropFormData = InsertCrop;

interface AddCropFormProps {
  onSuccess?: () => void;
}

const categories = ["Vegetables", "Fruits", "Grains", "Pulses", "Spices", "Others"];
const units = ["kg", "quintal", "ton", "pieces", "dozen"];

export default function AddCropForm({ onSuccess }: AddCropFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertCropFormData>({
    defaultValues: {
      farmerId: "farmer-1", // In real app, get from auth context
      name: "",
      category: "",
      variety: "",
      quantity: "",
      unit: "kg",
      pricePerUnit: "",
      description: "",
      images: [],
      harvestDate: new Date(),
      expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      isOrganic: false,
      isAvailable: true,
      location: "",
      qualityMetrics: {
        size: "",
        color: "",
        blemishes: ""
      }
    },
  });

  const createCropMutation = useMutation({
    mutationFn: async (data: InsertCropFormData) => {
      const response = await fetch("/api/crops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create crop");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Crop added successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/crops"] });
      form.reset();
      setIsOpen(false);
      onSuccess?.();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add crop. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertCropFormData) => {
    createCropMutation.mutate(data);
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="w-full"
        data-testid="button-add-crop"
      >
        <Plus className="mr-2 h-4 w-4" />
        Add New Crop
      </Button>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Add New Crop</CardTitle>
        <CardDescription>
          Add your crop to the marketplace and connect with buyers
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Crop Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Tomatoes, Wheat, Rice"
                        {...field}
                        data-testid="input-crop-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-category">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="variety"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Variety</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Organic, Hybrid"
                        {...field}
                        value={field.value ?? ""}
                        data-testid="input-variety"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Pune, Maharashtra"
                        {...field}
                        value={field.value ?? ""}
                        data-testid="input-location"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., 100"
                        {...field}
                        data-testid="input-quantity"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-unit">
                          <SelectValue placeholder="Select unit" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {units.map((unit) => (
                          <SelectItem key={unit} value={unit}>
                            {unit}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="pricePerUnit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price per Unit (₹)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., 45"
                        {...field}
                        data-testid="input-price"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe your crop, quality, farming practices..."
                      {...field}
                      value={field.value ?? ""}
                      data-testid="textarea-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="qualityMetrics.size"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Size Quality</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Uniform (95%)"
                        {...field}
                        data-testid="input-size-quality"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="qualityMetrics.color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Color Quality</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Perfect ripeness"
                        {...field}
                        data-testid="input-color-quality"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="qualityMetrics.blemishes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Blemishes</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Minimal (2%)"
                        {...field}
                        data-testid="input-blemishes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="isOrganic"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>Organic Certification</FormLabel>
                    <div className="text-sm text-muted-foreground">
                      Is this crop organically grown and certified?
                    </div>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value ?? false}
                      onCheckedChange={field.onChange}
                      data-testid="switch-organic"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createCropMutation.isPending}
                data-testid="button-submit-crop"
              >
                {createCropMutation.isPending ? "Adding..." : "Add Crop"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}