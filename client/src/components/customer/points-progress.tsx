import { Card, CardContent } from "@/components/ui/card";

interface PointsProgressProps {
  currentPoints: number;
  tier: string;
}

const tierThresholds = {
  Bronze: 0,
  Silver: 500,
  Gold: 2000,
  Platinum: 5000,
};

export default function PointsProgress({ currentPoints, tier }: PointsProgressProps) {
  const currentTierThreshold = tierThresholds[tier as keyof typeof tierThresholds] || 0;
  
  // Determine next tier
  const tiers = Object.entries(tierThresholds);
  const currentTierIndex = tiers.findIndex(([tierName]) => tierName === tier);
  const nextTier = currentTierIndex < tiers.length - 1 ? tiers[currentTierIndex + 1] : null;
  
  const nextTierThreshold = nextTier ? nextTier[1] : currentPoints;
  const progress = nextTier ? (currentPoints / nextTierThreshold) * 100 : 100;
  const pointsNeeded = nextTier ? nextTierThreshold - currentPoints : 0;

  return (
    <Card className="bg-white shadow-sm border border-gray-200 mb-8">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {nextTier ? `Progress to ${nextTier[0]}` : `${tier} Tier Achieved!`}
          </h3>
          <span className="text-sm text-gray-500">
            {currentPoints} / {nextTierThreshold} points
          </span>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
          <div 
            className="bg-gradient-to-r from-primary to-secondary h-3 rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${Math.min(progress, 100)}%` }}
          ></div>
        </div>
        
        {nextTier ? (
          <p className="text-sm text-gray-600">
            {pointsNeeded} more points needed for {nextTier[0]} tier and exclusive rewards!
          </p>
        ) : (
          <p className="text-sm text-gray-600">
            Congratulations! You've reached the highest tier. Keep referring to maintain your status!
          </p>
        )}
      </CardContent>
    </Card>
  );
}
