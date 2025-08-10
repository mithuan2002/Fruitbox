import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Landing() {
  const [userType, setUserType] = useState<"business" | "customer" | null>(null);

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                <i className="fas fa-seedling text-white text-sm"></i>
              </div>
              <span className="text-xl font-bold text-gray-900">Fruitbox</span>
            </div>
            <Button onClick={handleLogin} className="bg-primary hover:bg-blue-700">
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            Referral Management Platform
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Turn Your Customers Into 
            <span className="text-primary"> Brand Ambassadors</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Empower your offline retail business with a powerful referral system. 
            Reward customers with points, send personalized SMS coupons, and track 
            every referral to grow your business exponentially.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={handleLogin} size="lg" className="bg-primary hover:bg-blue-700">
              Start Free Trial
            </Button>
            <Button variant="outline" size="lg" onClick={() => window.location.href = '/phone-access'}>
              Check My Rewards
            </Button>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Already have a referral code? Check your points and rewards without creating an account.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-share-alt text-primary text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Smart Referral System
              </h3>
              <p className="text-gray-600">
                Generate unique referral codes for each customer and track their performance with detailed analytics.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-coins text-secondary text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Points & Rewards
              </h3>
              <p className="text-gray-600">
                Reward customers with points for successful referrals and let them redeem personalized offers.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-sms text-accent text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                SMS Integration
              </h3>
              <p className="text-gray-600">
                Send coupon codes and promotional messages directly to customers via SMS campaigns.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-chart-line text-purple-600 text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Real-time Analytics
              </h3>
              <p className="text-gray-600">
                Track referral performance, conversion rates, and revenue generated from your referral program.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-users text-pink-600 text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Customer Management
              </h3>
              <p className="text-gray-600">
                Manage customer profiles, track their tier status, and view their complete referral history.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-mobile-alt text-green-600 text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Mobile Optimized
              </h3>
              <p className="text-gray-600">
                Perfect experience for customers on mobile devices to share referrals and track rewards.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* User Type Selection */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Choose Your Experience
            </h2>
            <p className="text-gray-600">
              Are you a business owner or a customer looking to earn rewards?
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card 
              className={`cursor-pointer transition-all border-2 ${
                userType === "business" ? "border-primary bg-primary/5" : "border-gray-200 hover:border-gray-300"
              }`}
              onClick={() => setUserType("business")}
            >
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-store text-primary text-2xl"></i>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Business Owner
                </h3>
                <p className="text-gray-600 mb-4">
                  Set up referral programs, create offers, manage customers, and track performance analytics.
                </p>
                <ul className="text-sm text-gray-500 space-y-1">
                  <li>• Create and manage offers</li>
                  <li>• Track referral analytics</li>
                  <li>• Send SMS campaigns</li>
                  <li>• Manage customer rewards</li>
                </ul>
              </CardContent>
            </Card>

            <Card 
              className={`cursor-pointer transition-all border-2 ${
                userType === "customer" ? "border-primary bg-primary/5" : "border-gray-200 hover:border-gray-300"
              }`}
              onClick={() => setUserType("customer")}
            >
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-user text-secondary text-2xl"></i>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Customer
                </h3>
                <p className="text-gray-600 mb-4">
                  Refer friends, earn points, redeem rewards, and track your referral performance.
                </p>
                <ul className="text-sm text-gray-500 space-y-1">
                  <li>• Share referral codes</li>
                  <li>• Earn points for referrals</li>
                  <li>• Redeem exclusive offers</li>
                  <li>• Track reward progress</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-8">
            <Button 
              onClick={handleLogin} 
              size="lg" 
              className="bg-primary hover:bg-blue-700"
              disabled={!userType}
            >
              {userType ? `Continue as ${userType === "business" ? "Business" : "Customer"}` : "Select an option above"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
