
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/navigation";
import Sidebar from "@/components/business/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Settings() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: businessProfile, isLoading: businessLoading } = useQuery({
    queryKey: ["/api/business/profile"],
    retry: false,
  });

  const [formData, setFormData] = useState({
    name: businessProfile?.name || "",
    description: businessProfile?.description || "",
    phone: businessProfile?.phone || "",
    address: businessProfile?.address || "",
    pointsPerReferral: businessProfile?.pointsPerReferral || 100,
  });

  const updateBusinessMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      await apiRequest("PUT", "/api/business/profile", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Business settings updated successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/business/profile"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update settings",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateBusinessMutation.mutate(formData);
  };

  if (isLoading || businessLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
            <i className="fas fa-cog text-white text-sm"></i>
          </div>
          <p className="text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation userType="business" />
      
      <div className="flex">
        <Sidebar activeItem="settings" />
        
        <div className="ml-64 flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Business Settings</h1>
            <p className="text-gray-600">Configure your business profile and referral program settings</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Business Profile */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-white shadow-sm border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900">Business Profile</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Business Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your Business Name"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Brief description of your business..."
                        rows={3}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="+1234567890"
                        />
                      </div>

                      <div>
                        <Label htmlFor="pointsPerReferral">Points Per Referral</Label>
                        <Input
                          id="pointsPerReferral"
                          type="number"
                          value={formData.pointsPerReferral}
                          onChange={(e) => setFormData({ ...formData, pointsPerReferral: parseInt(e.target.value) || 100 })}
                          placeholder="100"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="address">Address</Label>
                      <Textarea
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="Your business address..."
                        rows={2}
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className="bg-primary hover:bg-blue-700"
                      disabled={updateBusinessMutation.isPending}
                    >
                      {updateBusinessMutation.isPending ? "Saving..." : "Save Changes"}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* SMS Settings */}
              <Card className="bg-white shadow-sm border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900">SMS Notifications</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">Purchase Notifications</h4>
                        <p className="text-sm text-gray-600">Send SMS when customers make purchases</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-green-600">Enabled</span>
                        <i className="fas fa-check-circle text-green-600"></i>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">Referral Rewards</h4>
                        <p className="text-sm text-gray-600">Notify customers when they earn referral points</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-green-600">Enabled</span>
                        <i className="fas fa-check-circle text-green-600"></i>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">Points Balance</h4>
                        <p className="text-sm text-gray-600">Send points balance when requested via SMS</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-green-600">Enabled</span>
                        <i className="fas fa-check-circle text-green-600"></i>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Stats */}
            <div className="space-y-6">
              <Card className="bg-white shadow-sm border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900">Quick Stats</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total Customers:</span>
                      <span className="font-semibold text-gray-900">0</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Active Offers:</span>
                      <span className="font-semibold text-gray-900">0</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">SMS Sent:</span>
                      <span className="font-semibold text-gray-900">0</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Points Distributed:</span>
                      <span className="font-semibold text-gray-900">0</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-sm border border-gray-200">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900">SMS Integration</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <i className="fas fa-check-circle text-green-600"></i>
                        <span className="text-sm font-medium text-green-800">SMS Service Connected</span>
                      </div>
                      <p className="text-sm text-green-700 mt-1">
                        Your SMS service is active and ready to send notifications
                      </p>
                    </div>

                    <div className="text-center">
                      <Button variant="outline" size="sm">
                        <i className="fas fa-cog mr-2"></i>
                        Configure SMS
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
