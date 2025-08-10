
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/navigation";
import Sidebar from "@/components/business/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Offers() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    discountType: "percentage",
    discountValue: "",
    pointsRequired: "",
  });

  const [smsFormData, setSmsFormData] = useState({
    name: "",
    message: "",
    recipientType: "all",
  });

  const { data: offers, isLoading: offersLoading } = useQuery({
    queryKey: ["/api/offers"],
    retry: false,
  });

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
      setShowCreateForm(false);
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

  const sendCampaignMutation = useMutation({
    mutationFn: async (data: typeof smsFormData) => {
      await apiRequest("POST", "/api/sms-campaigns", data);
    },
    onSuccess: () => {
      toast({
        title: "Campaign Sent",
        description: "SMS campaign sent successfully!",
      });
      setSmsFormData({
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
    createOfferMutation.mutate(formData);
  };

  const handleSmsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendCampaignMutation.mutate(smsFormData);
  };

  if (isLoading || offersLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
            <i className="fas fa-tags text-white text-sm"></i>
          </div>
          <p className="text-gray-600">Loading offers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation userType="business" />
      
      <div className="flex">
        <Sidebar activeItem="offers" />
        
        <div className="ml-64 flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Offers & SMS Campaigns</h1>
            <p className="text-gray-600">Create offers and send SMS campaigns to customers</p>
          </div>

          <Tabs defaultValue="offers" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="offers">Offers & Rewards</TabsTrigger>
              <TabsTrigger value="sms">SMS Campaigns</TabsTrigger>
            </TabsList>

            <TabsContent value="offers" className="space-y-6">

          <div className="flex justify-end">
                <Button 
                  onClick={() => setShowCreateForm(!showCreateForm)}
                  className="bg-primary hover:bg-blue-700"
                >
                  <i className="fas fa-plus mr-2"></i>
                  Create Offer
                </Button>
              </div>

              {/* Create Offer Form */}
              {showCreateForm && (
            <Card className="mb-8 bg-white shadow-sm border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">Create New Offer</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Offer Title *</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="20% Off Electronics"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="pointsRequired">Points Required *</Label>
                      <Input
                        id="pointsRequired"
                        type="number"
                        value={formData.pointsRequired}
                        onChange={(e) => setFormData({ ...formData, pointsRequired: e.target.value })}
                        placeholder="500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Get 20% off all electronics when you redeem this offer..."
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="discountType">Discount Type</Label>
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
                      <Label htmlFor="discountValue">Discount Value</Label>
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
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      type="submit" 
                      className="bg-primary hover:bg-blue-700"
                      disabled={createOfferMutation.isPending}
                    >
                      {createOfferMutation.isPending ? "Creating..." : "Create Offer"}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => setShowCreateForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Offers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(offers || []).map((offer: any) => (
              <Card key={offer.id} className="bg-white shadow-sm border border-gray-200">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
                      <i className="fas fa-tag text-secondary"></i>
                    </div>
                    <Badge variant="secondary">
                      {offer.pointsRequired} pts
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{offer.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {offer.description || "No description provided"}
                    </p>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Discount:</span>
                      <span className="font-semibold text-secondary">
                        {offer.discountType === "percentage" ? `${offer.discountValue}%` : `$${offer.discountValue}`}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Status:</span>
                      <Badge variant={offer.isActive ? "default" : "secondary"}>
                        {offer.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <Button size="sm" variant="outline" className="flex-1">
                        <i className="fas fa-edit mr-1"></i>
                        Edit
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <i className="fas fa-chart-bar mr-1"></i>
                        Stats
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {(!offers || offers.length === 0) && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-tags text-gray-400 text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No offers created yet</h3>
              <p className="text-gray-600 mb-4">
                Create your first offer to start rewarding customer referrals
              </p>
              <Button 
                onClick={() => setShowCreateForm(true)}
                className="bg-primary hover:bg-blue-700"
              >
                Create First Offer
              </Button>
            </div>
          )}
            </TabsContent>

            <TabsContent value="sms" className="space-y-6">
              {/* SMS Campaign Form */}
              <Card className="bg-white shadow-sm border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900">Send SMS Campaign</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSmsSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="campaignName">Campaign Name *</Label>
                      <Input
                        id="campaignName"
                        value={smsFormData.name}
                        onChange={(e) => setSmsFormData({ ...smsFormData, name: e.target.value })}
                        placeholder="Holiday Special Campaign"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="recipients">Recipients</Label>
                      <Select 
                        value={smsFormData.recipientType} 
                        onValueChange={(value) => setSmsFormData({ ...smsFormData, recipientType: value })}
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
                      <Label htmlFor="message">Message *</Label>
                      <Textarea
                        id="message"
                        value={smsFormData.message}
                        onChange={(e) => setSmsFormData({ ...smsFormData, message: e.target.value })}
                        placeholder="Hi! We have a special offer just for you..."
                        rows={4}
                        required
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className="bg-secondary hover:bg-green-700"
                      disabled={sendCampaignMutation.isPending}
                    >
                      {sendCampaignMutation.isPending ? "Sending..." : "Send Campaign"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
