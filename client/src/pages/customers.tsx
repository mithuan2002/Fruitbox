
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/navigation";
import Sidebar from "@/components/business/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

export default function Customers() {
  const { isAuthenticated, isLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: customers, isLoading: customersLoading } = useQuery({
    queryKey: ["/api/business/customers"],
    retry: false,
  });

  if (isLoading || customersLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
            <i className="fas fa-users text-white text-sm"></i>
          </div>
          <p className="text-gray-600">Loading customers...</p>
        </div>
      </div>
    );
  }

  const filteredCustomers = (customers || []).filter((customer: any) =>
    customer.phone?.includes(searchTerm) || 
    customer.referralCode?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation userType="business" />
      
      <div className="flex">
        <Sidebar activeItem="customers" />
        
        <div className="ml-64 flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
            <p className="text-gray-600">Manage customer points, referrals, and SMS tracking</p>
          </div>

          {/* Search and Add Customer */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <Input
              placeholder="Search by phone or referral code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
            <Button className="bg-primary hover:bg-blue-700">
              <i className="fas fa-plus mr-2"></i>
              Add SMS Customer
            </Button>
          </div>

          {/* Customers Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredCustomers.map((customer: any) => (
              <Card key={customer.id} className="bg-white shadow-sm border border-gray-200">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <i className="fas fa-user text-primary"></i>
                    </div>
                    <Badge variant={customer.totalReferrals > 0 ? "default" : "secondary"}>
                      {customer.totalReferrals || 0} referrals
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">
                    {customer.phone || "Unknown"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Points:</span>
                      <span className="font-semibold text-primary">{customer.totalPoints || 0}</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Referral Code:</span>
                      <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                        {customer.referralCode || "N/A"}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Last Purchase:</span>
                      <span className="text-sm">
                        {customer.lastPurchaseAt ? new Date(customer.lastPurchaseAt).toLocaleDateString() : "Never"}
                      </span>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <Button size="sm" variant="outline" className="flex-1">
                        <i className="fas fa-sms mr-1"></i>
                        SMS
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <i className="fas fa-history mr-1"></i>
                        History
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredCustomers.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-users text-gray-400 text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No customers found</h3>
              <p className="text-gray-600 mb-4">
                {searchTerm ? "Try adjusting your search criteria" : "Start tracking purchases to build your customer base"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
