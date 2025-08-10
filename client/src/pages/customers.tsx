
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/navigation";
import Sidebar from "@/components/business/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function Customers() {
  const { isAuthenticated, isLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: customers, isLoading: customersLoading } = useQuery({
    queryKey: ["/api/business/customers"],
    retry: false,
  });

  const filteredCustomers = (customers || []).filter((customer: any) => 
    customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone?.includes(searchTerm) ||
    customer.firstName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading || customersLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
            <i className="fas fa-users text-white text-sm"></i>
          </div>
          <p className="text-gray-600">Loading customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation userType="business" />
      
      <div className="flex">
        <Sidebar activeItem="customers" />
        
        <div className="ml-64 flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
            <p className="text-gray-600">View and manage your customer base</p>
          </div>

          <div className="mb-6">
            <Input
              placeholder="Search customers by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-md"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCustomers.map((customer: any) => (
              <Card key={customer.id} className="bg-white shadow-sm border border-gray-200">
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <i className="fas fa-user text-blue-600"></i>
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {customer.firstName || "Customer"}
                      </CardTitle>
                      <p className="text-sm text-gray-600">{customer.email}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Phone:</span>
                      <span className="text-sm font-medium">{customer.phone || "N/A"}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Total Points:</span>
                      <span className="text-sm font-medium text-blue-600">
                        {customer.totalPoints || 0}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Referrals:</span>
                      <span className="text-sm font-medium">{customer.referralCount || 0}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Tier:</span>
                      <Badge variant="secondary">{customer.tier || "Bronze"}</Badge>
                    </div>

                    <div className="border-t pt-2 mt-2">
                      <p className="text-xs text-gray-500">
                        Referral Code: {customer.referralCode || "N/A"}
                      </p>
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
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {searchTerm ? "No customers found" : "No customers yet"}
              </h3>
              <p className="text-gray-600">
                {searchTerm 
                  ? "Try adjusting your search terms" 
                  : "Start promoting your referral program to gain customers"
                }
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
