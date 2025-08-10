
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";
import Sidebar from "@/components/business/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";

export default function BusinessDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  const { data: businessProfile, isLoading: businessLoading } = useQuery({
    queryKey: ["/api/business/profile"],
    enabled: isAuthenticated,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/business/stats"],
    enabled: isAuthenticated && !!businessProfile,
    retry: false,
    staleTime: 2 * 60 * 1000,
  });

  const { data: referrals, isLoading: referralsLoading } = useQuery({
    queryKey: ["/api/business/referrals"],
    enabled: isAuthenticated && !!businessProfile,
    retry: false,
    staleTime: 1 * 60 * 1000,
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading || businessLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
            <i className="fas fa-seedling text-white text-sm"></i>
          </div>
          <p className="text-gray-600">Loading your business dashboard...</p>
        </div>
      </div>
    );
  }

  if (!businessProfile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-4xl mx-auto p-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-store text-blue-600 text-2xl"></i>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Welcome to Fruitbox Business
            </h2>
            <p className="text-gray-600 mb-6">
              You need to set up your business profile to start managing your referral program.
            </p>
            <button
              onClick={() => window.location.href = "/business/setup"}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Set Up Business Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation userType="business" />

      <div className="flex">
        <Sidebar activeItem="dashboard" />

        <div className="ml-64 flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Manage your referral program and track performance</p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="bg-white shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-share-alt text-blue-600"></i>
                  </div>
                  <div className="ml-4 flex-1">
                    <p className="text-sm text-gray-600">Total Referrals</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {statsLoading ? "..." : stats?.totalReferrals || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-dollar-sign text-green-600"></i>
                  </div>
                  <div className="ml-4 flex-1">
                    <p className="text-sm text-gray-600">Revenue Generated</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ${statsLoading ? "..." : stats?.totalRevenue || "0"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-users text-purple-600"></i>
                  </div>
                  <div className="ml-4 flex-1">
                    <p className="text-sm text-gray-600">Active Customers</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {statsLoading ? "..." : stats?.activeCustomers || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white shadow-sm border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-chart-pie text-orange-600"></i>
                  </div>
                  <div className="ml-4 flex-1">
                    <p className="text-sm text-gray-600">Conversion Rate</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {statsLoading ? "..." : `${stats?.conversionRate || "0.0"}%`}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Referrals */}
          <Card className="bg-white shadow-sm border border-gray-200">
            <CardHeader className="border-b border-gray-200">
              <CardTitle className="text-lg font-semibold text-gray-900">Recent Referrals</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {referralsLoading ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">Loading referrals...</p>
                </div>
              ) : !referrals || referrals.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-share-alt text-gray-400 text-xl"></i>
                  </div>
                  <p className="text-gray-600">No referrals yet</p>
                  <p className="text-sm text-gray-500">Start promoting your referral program to see activity here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {referrals.slice(0, 5).map((referral: any) => (
                    <div key={referral.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <i className="fas fa-user text-green-600 text-sm"></i>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {referral.referredPhone || referral.referredEmail || "Anonymous"}
                          </p>
                          <p className="text-xs text-gray-500">
                            Code: {referral.referralCode}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">
                          ${referral.purchaseAmount}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(referral.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
