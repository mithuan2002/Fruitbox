import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function SmsCampaignForm() {
  const [formData, setFormData] = useState({
    name: "",
    message: "",
    recipientType: "all",
  });

  const { toast } = useToast();

  const sendCampaignMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return await apiRequest("POST", "/api/sms-campaigns", data);
    },
    onSuccess: (response) => {
      const data = response.json();
      toast({
        title: "Campaign Sent",
        description: `SMS campaign sent successfully to recipients!`,
      });
      setFormData({
        name: "",
        message: "",
        recipientType: "all",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send SMS campaign",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendCampaignMutation.mutate(formData);
  };

  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900">SMS Campaign</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="campaignName" className="block text-sm font-medium text-gray-700 mb-2">
              Campaign Name
            </Label>
            <Input
              id="campaignName"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Holiday Special"
              required
            />
          </div>

          <div>
            <Label htmlFor="recipients" className="block text-sm font-medium text-gray-700 mb-2">
              Recipients
            </Label>
            <Select 
              value={formData.recipientType} 
              onValueChange={(value) => setFormData({ ...formData, recipientType: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Customers</SelectItem>
                <SelectItem value="top_referrers">Top Referrers</SelectItem>
                <SelectItem value="new_customers">New Customers</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
              Message
            </Label>
            <Textarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Hi! We have a special offer just for you..."
              rows={4}
              required
            />
          </div>

          <Button 
            type="submit" 
            className="w-full bg-secondary hover:bg-green-700"
            disabled={sendCampaignMutation.isPending}
          >
            {sendCampaignMutation.isPending ? "Sending..." : "Send Campaign"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
