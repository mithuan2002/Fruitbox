import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function CreateOfferForm() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    discountType: "percentage",
    discountValue: "",
    pointsRequired: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createOfferMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      await apiRequest("POST", "/api/offers", {
        ...data,
        discountValue: parseFloat(data.discountValue),
        pointsRequired: parseInt(data.pointsRequired),
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Offer created successfully!",
      });
      setFormData({
        title: "",
        description: "",
        discountType: "percentage",
        discountValue: "",
        pointsRequired: "",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/offers"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create offer",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createOfferMutation.mutate(formData);
  };

  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900">Create New Offer</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Offer Title
            </Label>
            <Input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="20% Off Electronics"
              required
            />
          </div>

          <div>
            <Label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Get 20% off all electronics when you redeem this offer..."
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="discountType" className="block text-sm font-medium text-gray-700 mb-2">
              Discount Type
            </Label>
            <Select 
              value={formData.discountType} 
              onValueChange={(value) => setFormData({ ...formData, discountType: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="percentage">Percentage</SelectItem>
                <SelectItem value="fixed">Fixed Amount</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="discountValue" className="block text-sm font-medium text-gray-700 mb-2">
              Discount Value
            </Label>
            <Input
              id="discountValue"
              type="number"
              step="0.01"
              value={formData.discountValue}
              onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
              placeholder={formData.discountType === "percentage" ? "20" : "50"}
              required
            />
          </div>

          <div>
            <Label htmlFor="pointsRequired" className="block text-sm font-medium text-gray-700 mb-2">
              Points Required
            </Label>
            <Input
              id="pointsRequired"
              type="number"
              value={formData.pointsRequired}
              onChange={(e) => setFormData({ ...formData, pointsRequired: e.target.value })}
              placeholder="500"
              required
            />
          </div>

          <Button 
            type="submit" 
            className="w-full bg-primary hover:bg-blue-700"
            disabled={createOfferMutation.isPending}
          >
            {createOfferMutation.isPending ? "Creating..." : "Create Offer"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
