import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import PointsProgress from "@/components/customer/points-progress";
import ShareEarnCard from "@/components/customer/share-earn-card";
import RewardsCard from "@/components/customer/rewards-card";
import ActivityFeed from "@/components/customer/activity-feed";
import StatsGrid from "@/components/customer/stats-grid";

export default function CustomerDashboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();

  const { data: customerProfile, isLoading: customerLoading } = useQuery({
    queryKey: ["/api/customer/profile"],
    retry: false,
  });

  const { data: pointsHistory, isLoading: historyLoading } = useQuery({
    queryKey: ["/api/customer/points-history"],
    retry: false,
  });

  const { data: referrals, isLoading: referralsLoading } = useQuery({
    queryKey: ["/api/customer/referrals"],
    retry: false,
  });

  const { data: offers, isLoading: offersLoading } = useQuery({
    queryKey: ["/api/offers"],
    retry: false,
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

  if (isLoading || customerLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
            <i className="fas fa-seedling text-white text-sm"></i>
          </div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!customerProfile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-4xl mx-auto p-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <div className="w-16 h-16 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-user text-secondary text-2xl"></i>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Welcome to Fruitbox Rewards
            </h2>
            <p className="text-gray-600 mb-6">
              You need to join a business's referral program to start earning rewards.
            </p>
            <button
              onClick={() => window.location.href = "/customer/join"}
              className="bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Join a Business
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation userType="customer" />
      
      <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Customer Header */}
        <div className="bg-gradient-to-r from-primary to-secondary rounded-xl p-6 text-white mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
            <div className="mb-4 sm:mb-0">
              <h1 className="text-2xl font-bold">
                Welcome back, {user?.firstName || "Customer"}!
              </h1>
              <p className="text-blue-100">Your referral journey continues</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-blue-100">Total Points</p>
              <p className="text-3xl font-bold">{customerProfile?.totalPoints || 0}</p>
            </div>
          </div>
        </div>

        {/* Points Progress */}
        <PointsProgress 
          currentPoints={customerProfile?.totalPoints || 0}
          tier={customerProfile?.tier || "Bronze"}
        />

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <ShareEarnCard 
            referralCode={customerProfile?.referralCode || ""} 
            pointsPerReferral={100}
          />
          <RewardsCard 
            offers={offers || []} 
            currentPoints={customerProfile?.totalPoints || 0}
            loading={offersLoading}
          />
        </div>

        {/* Recent Activity */}
        <ActivityFeed 
          transactions={pointsHistory || []} 
          loading={historyLoading} 
        />

        {/* Stats Grid */}
        <StatsGrid 
          totalReferrals={customerProfile?.totalReferrals || 0}
          totalEarnings={customerProfile?.totalEarnings || "0"}
          tier={customerProfile?.tier || "Bronze"}
        />
      </div>
    </div>
  );
}
