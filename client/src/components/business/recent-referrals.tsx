import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";

interface Referral {
  id: string;
  referralCode: string;
  purchaseAmount: string;
  pointsEarned: number;
  referredPhone?: string;
  referredEmail?: string;
  createdAt: string;
  status: string;
}

interface RecentReferralsProps {
  referrals: Referral[];
  loading?: boolean;
}

export default function RecentReferrals({ referrals, loading }: RecentReferralsProps) {
  if (loading) {
    return (
      <Card className="bg-white shadow-sm border border-gray-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">Recent Referrals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <div className="text-right space-y-2">
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <CardHeader className="border-b border-gray-200">
        <CardTitle className="text-lg font-semibold text-gray-900">Recent Referrals</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {referrals.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-share-alt text-gray-400 text-xl"></i>
            </div>
            <p className="text-gray-600">No referrals yet</p>
            <p className="text-sm text-gray-500">Start promoting your referral program to see activity here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {referrals.slice(0, 5).map((referral) => (
              <div key={referral.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
                    <i className="fas fa-user text-secondary text-sm"></i>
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
  );
}
