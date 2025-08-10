import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import Sidebar from "@/components/business/sidebar";
import StatsCard from "@/components/business/stats-card";
import RecentReferrals from "@/components/business/recent-referrals";
import { Button } from "@/components/ui/button";


export default function BusinessDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  const { data: businessProfile, isLoading: businessLoading } = useQuery({
    queryKey: ["/api/business/profile"],
    enabled: isAuthenticated,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/business/stats"],
    enabled: isAuthenticated && !!businessProfile,
    retry: false,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  const { data: referrals, isLoading: referralsLoading } = useQuery({
    queryKey: ["/api/business/referrals"],
    enabled: isAuthenticated && !!businessProfile,
    retry: false,
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Handle unauthorized errors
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
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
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
            <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-store text-primary text-2xl"></i>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Welcome to Fruitbox Business
            </h2>
            <p className="text-gray-600 mb-6">
              You need to set up your business profile to start managing your referral program.
            </p>
            <button
              onClick={() => window.location.href = "/business/setup"}
              className="bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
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
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600">Manage your referral program and track performance</p>
              </div>
              <div className="flex gap-3">
                <Button 
                  onClick={() => window.location.href = '/offers'}
                  className="bg-primary hover:bg-blue-700"
                >
                  <i className="fas fa-tags mr-2"></i>
                  Create Offer
                </Button>
                <Button 
                  onClick={() => window.location.href = '/offers'}
                  className="bg-secondary hover:bg-green-700"
                >
                  <i className="fas fa-sms mr-2"></i>
                  Send SMS
                </Button>
              </div>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Referrals"
              value={stats?.totalReferrals || 0}
              icon="fas fa-share-alt"
              color="primary"
              change="+12%"
              loading={statsLoading}
            />
            <StatsCard
              title="Revenue Generated"
              value={`$${stats?.totalRevenue || "0"}`}
              icon="fas fa-dollar-sign"
              color="secondary"
              change="+24%"
              loading={statsLoading}
            />
            <StatsCard
              title="Active Customers"
              value={stats?.activeCustomers || 0}
              icon="fas fa-users"
              color="accent"
              change="+8%"
              loading={statsLoading}
            />
            <StatsCard
              title="Conversion Rate"
              value={`${stats?.conversionRate || "0.0"}%`}
              icon="fas fa-chart-pie"
              color="purple"
              change="+5%"
              loading={statsLoading}
            />
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 gap-8">
            <RecentReferrals referrals={referrals || []} loading={referralsLoading} />
          </div>
        </div>
      </div>
    </div>
  );
}