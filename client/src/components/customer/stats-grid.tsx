import { Card, CardContent } from "@/components/ui/card";

interface StatsGridProps {
  totalReferrals: number;
  totalEarnings: string;
  tier: string;
}

const getTierIcon = (tier: string) => {
  switch (tier) {
    case "Platinum":
      return "fas fa-crown";
    case "Gold":
      return "fas fa-medal";
    case "Silver":
      return "fas fa-award";
    default:
      return "fas fa-trophy";
  }
};

const getTierColor = (tier: string) => {
  switch (tier) {
    case "Platinum":
      return "bg-purple-100 text-purple-600";
    case "Gold":
      return "bg-yellow-100 text-yellow-600";
    case "Silver":
      return "bg-gray-100 text-gray-600";
    default:
      return "bg-accent/10 text-accent";
  }
};

export default function StatsGrid({ totalReferrals, totalEarnings, tier }: StatsGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="bg-white shadow-sm border border-gray-200">
        <CardContent className="p-6 text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
            <i className="fas fa-users text-primary"></i>
          </div>
          <p className="text-2xl font-bold text-gray-900">{totalReferrals}</p>
          <p className="text-sm text-gray-600">Total Referrals</p>
        </CardContent>
      </Card>

      <Card className="bg-white shadow-sm border border-gray-200">
        <CardContent className="p-6 text-center">
          <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
            <i className="fas fa-dollar-sign text-secondary"></i>
          </div>
          <p className="text-2xl font-bold text-gray-900">${totalEarnings}</p>
          <p className="text-sm text-gray-600">Total Savings</p>
        </CardContent>
      </Card>

      <Card className="bg-white shadow-sm border border-gray-200">
        <CardContent className="p-6 text-center">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3 ${getTierColor(tier)}`}>
            <i className={getTierIcon(tier)}></i>
          </div>
          <p className="text-2xl font-bold text-gray-900">{tier}</p>
          <p className="text-sm text-gray-600">Current Tier</p>
        </CardContent>
      </Card>
    </div>
  );
}
