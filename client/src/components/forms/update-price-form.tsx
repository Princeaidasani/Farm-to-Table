import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DollarSign, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Crop as SelectCrop } from "@shared/schema";

const updatePriceSchema = z.object({
  pricePerUnit: z.string().min(1, "Price is required").regex(/^\d+(\.\d{1,2})?$/, "Please enter a valid price"),
});

type UpdatePriceFormData = z.infer<typeof updatePriceSchema>;

interface UpdatePriceFormProps {
  crop: SelectCrop;
  onSuccess?: () => void;
}

export default function UpdatePriceForm({ crop, onSuccess }: UpdatePriceFormProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<UpdatePriceFormData>({
    resolver: zodResolver(updatePriceSchema),
    defaultValues: {
      pricePerUnit: crop.pricePerUnit,
    },
  });

  const updatePriceMutation = useMutation({
    mutationFn: async (data: UpdatePriceFormData) => {
      const response = await fetch(`/api/crops/${crop.id}/price`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update price");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Price Updated",
        description: `Price for ${crop.name} updated successfully!`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/crops"] });
      queryClient.invalidateQueries({ queryKey: ["/api/crops/farmer", crop.farmerId] });
      setOpen(false);
      onSuccess?.();
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: "Failed to update price. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: UpdatePriceFormData) => {
    updatePriceMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" data-testid={`button-update-price-${crop.id}`}>
          <TrendingUp className="mr-1 h-3 w-3" />
          Update Price
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <DollarSign className="mr-2 h-5 w-5 text-green-600" />
            Update Price - {crop.name}
          </DialogTitle>
          <DialogDescription>
            Current price: ₹{crop.pricePerUnit} per {crop.unit}
            <br />
            Update your crop price based on market conditions.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="pricePerUnit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Price per {crop.unit} (₹)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter new price"
                      {...field}
                      data-testid={`input-new-price-${crop.id}`}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                data-testid="button-cancel-price-update"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updatePriceMutation.isPending}
                data-testid="button-confirm-price-update"
              >
                {updatePriceMutation.isPending ? "Updating..." : "Update Price"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}