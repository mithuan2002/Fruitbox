import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Offer {
  id: string;
  title: string;
  discountType: string;
  discountValue: string;
  pointsRequired: number;
}

interface RewardsCardProps {
  offers: Offer[];
  currentPoints: number;
  loading?: boolean;
}

export default function RewardsCard({ offers, currentPoints, loading }: RewardsCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const redeemOfferMutation = useMutation({
    mutationFn: async (offerId: string) => {
      await apiRequest("POST", `/api/customer/redeem-offer/${offerId}`, {});
    },
    onSuccess: () => {
      toast({
        title: "Offer Redeemed!",
        description: "Your coupon code has been sent via SMS!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/customer/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/customer/points-history"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to redeem offer",
        variant: "destructive",
      });
    },
  });

  if (loading) {
    return (
      <Card className="bg-white shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Skeleton className="w-12 h-12 rounded-lg" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
          <Skeleton className="h-10 w-full mt-4" />
        </CardContent>
      </Card>
    );
  }

  // Filter available offers that user can afford
  const availableOffers = offers.filter(offer => offer.pointsRequired <= currentPoints);
  const nextOffer = offers.find(offer => offer.pointsRequired > currentPoints);

  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <CardContent className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
            <i className="fas fa-gift text-accent"></i>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Available Rewards</h3>
            <p className="text-sm text-gray-600">Redeem your points</p>
          </div>
        </div>
        
        <div className="space-y-2 mb-4">
          {offers.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">
              No offers available at the moment
            </p>
          ) : (
            offers.slice(0, 3).map((offer) => {
              const canAfford = offer.pointsRequired <= currentPoints;
              return (
                <div key={offer.id} className="flex items-center justify-between text-sm">
                  <span className={canAfford ? "text-gray-900" : "text-gray-400"}>
                    {offer.discountType === "percentage" ? `${offer.discountValue}%` : `$${offer.discountValue}`} Off - {offer.title}
                  </span>
                  <span className={`font-medium ${canAfford ? "text-primary" : "text-gray-400"}`}>
                    {offer.pointsRequired} pts
                  </span>
                </div>
              );
            })
          )}
        </div>
        
        {availableOffers.length > 0 ? (
          <Button 
            onClick={() => redeemOfferMutation.mutate(availableOffers[0].id)}
            disabled={redeemOfferMutation.isPending}
            className="w-full bg-accent hover:bg-yellow-600"
          >
            {redeemOfferMutation.isPending ? "Redeeming..." : `Redeem ${availableOffers[0].title} (${availableOffers[0].pointsRequired} pts)`}
          </Button>
        ) : nextOffer ? (
          <Button disabled className="w-full bg-gray-300 text-gray-500">
            Need {nextOffer.pointsRequired - currentPoints} more points for {nextOffer.title}
          </Button>
        ) : (
          <Button disabled className="w-full bg-gray-300 text-gray-500">
            No offers available
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
