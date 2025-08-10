import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Share2, Gift, Trophy, Star, Phone } from "lucide-react";
import { phoneAccessSchema, type PhoneAccess } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function PhoneAccess() {
  const [customerData, setCustomerData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<PhoneAccess>({
    resolver: zodResolver(phoneAccessSchema),
    defaultValues: {
      phone: "",
      businessId: "",
    },
  });

  const handlePhoneLookup = async (data: PhoneAccess) => {
    setIsLoading(true);
    try {
      const customer = await apiRequest(`/api/customers/phone-lookup`, "POST", data);
      setCustomerData(customer);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Phone number not found",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "Bronze": return "bg-amber-600";
      case "Silver": return "bg-gray-400";
      case "Gold": return "bg-yellow-500";
      case "Platinum": return "bg-purple-600";
      default: return "bg-gray-400";
    }
  };

  const getProgressPercentage = (points: number) => {
    // Basic tier progression: Bronze (0-99), Silver (100-299), Gold (300-699), Platinum (700+)
    if (points < 100) return (points / 100) * 100;
    if (points < 300) return 100;
    if (points < 700) return 100;
    return 100;
  };

  const getNextTierPoints = (tier: string, points: number) => {
    switch (tier) {
      case "Bronze": return 100 - points;
      case "Silver": return 300 - points;
      case "Gold": return 700 - points;
      default: return 0;
    }
  };

  if (!customerData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="max-w-md mx-auto pt-20">
          <Card>
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="w-8 h-8 text-orange-600 dark:text-orange-400" />
              </div>
              <CardTitle className="text-2xl">Access Your Rewards</CardTitle>
              <CardDescription>
                Enter your phone number to check your points and rewards
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(handlePhoneLookup)} className="space-y-4">
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    placeholder="Enter your phone number"
                    {...form.register("phone")}
                  />
                  {form.formState.errors.phone && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.phone.message}
                    </p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="businessId">Business Code</Label>
                  <Input
                    id="businessId"
                    placeholder="Enter the business code"
                    {...form.register("businessId")}
                  />
                  {form.formState.errors.businessId && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.businessId.message}
                    </p>
                  )}
                </div>

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? "Looking up..." : "Check My Rewards"}
                </Button>
              </form>

              <Alert className="mt-4">
                <AlertDescription>
                  Don't have a business code? Ask the store owner for their unique business identifier.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-4xl mx-auto pt-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome back{customerData.name ? `, ${customerData.name}` : ''}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Here's your rewards summary
          </p>
          <Button 
            variant="outline" 
            size="sm" 
            className="mt-2"
            onClick={() => setCustomerData(null)}
          >
            Check Different Number
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Points Summary */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-orange-600" />
                Your Rewards Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-orange-600">
                    {customerData.totalPoints}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Points</p>
                </div>
                <Badge className={`${getTierColor(customerData.tier)} text-white`}>
                  {customerData.tier} Tier
                </Badge>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Progress to next tier</span>
                  <span>{getNextTierPoints(customerData.tier, customerData.totalPoints)} points needed</span>
                </div>
                <Progress value={getProgressPercentage(customerData.totalPoints)} className="h-2" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <p className="text-2xl font-bold text-orange-600">{customerData.totalReferrals}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Successful Referrals</p>
                </div>
                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">${customerData.totalEarnings}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Earnings</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Referral Code */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Share2 className="w-5 h-5 text-blue-600" />
                Your Referral Code
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-xl font-mono font-bold text-blue-600 mb-2">
                  {customerData.referralCode}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Share this code with friends to earn points!
                </p>
                <Button 
                  size="sm" 
                  onClick={() => {
                    navigator.clipboard.writeText(customerData.referralCode);
                    toast({ title: "Copied!", description: "Referral code copied to clipboard" });
                  }}
                >
                  Copy Code
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Available Rewards */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-purple-600" />
                Available Rewards
              </CardTitle>
              <CardDescription>
                Redeem your points for these exclusive offers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { title: "10% Off Next Purchase", points: 50, description: "Valid for 30 days" },
                  { title: "Free Coffee", points: 100, description: "Any size, any blend" },
                  { title: "20% Off Next Purchase", points: 150, description: "Maximum $50 discount" },
                  { title: "Free Dessert", points: 200, description: "Choice of cake or pastry" },
                ].map((reward, index) => (
                  <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <h3 className="font-semibold mb-2">{reward.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{reward.description}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{reward.points} points</Badge>
                      <Button 
                        size="sm" 
                        disabled={customerData.totalPoints < reward.points}
                      >
                        {customerData.totalPoints >= reward.points ? "Redeem" : "Not enough points"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}