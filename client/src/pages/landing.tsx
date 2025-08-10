
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Landing() {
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
            SMS-Driven Referral Management
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Grow Your Retail Business with 
            <span className="text-primary"> Smart SMS Referrals</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Transform your offline retail customers into brand ambassadors with automated SMS-driven 
            referral tracking. Reward purchases with points, send personalized offers, and boost 
            sales without any customer app or login required.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={handleLogin} size="lg" className="bg-primary hover:bg-blue-700">
              Start Free Trial
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-mobile-alt text-primary text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                SMS-Only Customer Experience
              </h3>
              <p className="text-gray-600">
                Your customers never need to download apps or create accounts. Everything happens through simple SMS messages.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-coins text-secondary text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Automatic Points Tracking
              </h3>
              <p className="text-gray-600">
                Track purchases and referrals automatically. Award points and send balance updates via SMS instantly.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-share-alt text-accent text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Smart Referral Codes
              </h3>
              <p className="text-gray-600">
                Generate unique referral codes for each customer and track referral performance automatically.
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
                Track referral performance, conversion rates, and revenue generated from your SMS referral program.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-tags text-pink-600 text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Automated Offers & Coupons
              </h3>
              <p className="text-gray-600">
                Create offers, send SMS coupons automatically, and let customers redeem rewards seamlessly.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-store text-green-600 text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Retail-First Design
              </h3>
              <p className="text-gray-600">
                Built specifically for offline retail businesses. No complicated setup, just simple SMS-driven growth.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-gray-600">
              Simple 3-step process to turn your customers into referral champions
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">1</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Customer Makes Purchase
              </h3>
              <p className="text-gray-600">
                When a customer buys something, input their phone number and purchase amount into our system.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-secondary">2</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Automatic SMS & Points
              </h3>
              <p className="text-gray-600">
                Customer receives SMS with points earned, referral code, and available offers automatically.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-accent">3</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Referrals & Growth
              </h3>
              <p className="text-gray-600">
                Customers share their codes, bring new customers, and redeem rewards - all through SMS.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-primary to-secondary rounded-2xl p-8 text-white text-center">
          <h2 className="text-2xl font-bold mb-4">
            Ready to Grow Your Retail Business?
          </h2>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Join hundreds of retail businesses using SMS-driven referrals to increase customer retention and drive new sales.
          </p>
          <Button 
            onClick={handleLogin} 
            size="lg" 
            className="bg-white text-primary hover:bg-gray-100"
          >
            Start Your Free Trial Today
          </Button>
        </div>
      </div>
    </div>
  );
}
