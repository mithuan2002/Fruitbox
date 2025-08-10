
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/navigation";
import Sidebar from "@/components/business/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

export default function Referrals() {
  const { isAuthenticated, isLoading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: referrals, isLoading: referralsLoading } = useQuery({
    queryKey: ["/api/business/referrals"],
    retry: false,
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/business/stats"],
    retry: false,
  });

  if (isLoading || referralsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
            <i className="fas fa-share-alt text-white text-sm"></i>
          </div>
          <p className="text-gray-600">Loading referrals...</p>
        </div>
      </div>
    );
  }

  const filteredReferrals = (referrals || []).filter((referral: any) => {
    const matchesSearch = referral.referralCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         referral.referredPhone?.includes(searchTerm);
    const matchesStatus = statusFilter === "all" || referral.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation userType="business" />
      
      <div className="flex">
        <Sidebar activeItem="referrals" />
        
        <div className="ml-64 flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Referral Tracking</h1>
            <p className="text-gray-600">Monitor referral performance and points distribution</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="bg-white shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <i className="fas fa-share-alt text-primary"></i>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Total Referrals</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.totalReferrals || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
                    <i className="fas fa-dollar-sign text-secondary"></i>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Revenue Generated</p>
                    <p className="text-2xl font-bold text-gray-900">${stats?.totalRevenue || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
                    <i className="fas fa-percentage text-accent"></i>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Conversion Rate</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.conversionRate || 0}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-coins text-purple-600"></i>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-600">Points Distributed</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.totalPointsDistributed || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <Input
              placeholder="Search by referral code or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Referrals List */}
          <Card className="bg-white shadow-sm border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">Recent Referrals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredReferrals.map((referral: any) => (
                  <div key={referral.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <i className="fas fa-user text-primary text-sm"></i>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{referral.referredPhone || "Unknown"}</p>
                        <p className="text-sm text-gray-600">
                          Code: <span className="font-mono">{referral.referralCode}</span>
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-medium text-gray-900">${referral.purchaseAmount || 0}</p>
                        <p className="text-sm text-gray-600">{referral.pointsEarned || 0} pts</p>
                      </div>
                      
                      <Badge 
                        variant={referral.status === "completed" ? "default" : 
                                referral.status === "pending" ? "secondary" : "destructive"}
                      >
                        {referral.status || "pending"}
                      </Badge>
                      
                      <div className="text-right text-sm text-gray-500">
                        {referral.createdAt ? new Date(referral.createdAt).toLocaleDateString() : "N/A"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredReferrals.length === 0 && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-share-alt text-gray-400 text-2xl"></i>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No referrals found</h3>
                  <p className="text-gray-600">
                    {searchTerm || statusFilter !== "all" 
                      ? "Try adjusting your search criteria" 
                      : "Referrals will appear here when customers start referring others"}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
