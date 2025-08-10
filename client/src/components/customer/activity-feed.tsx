import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";

interface PointTransaction {
  id: string;
  type: "earned" | "redeemed" | "expired";
  points: number;
  description: string;
  createdAt: string;
}

interface ActivityFeedProps {
  transactions: PointTransaction[];
  loading?: boolean;
}

const getActivityIcon = (type: string) => {
  switch (type) {
    case "earned":
      return "fas fa-plus";
    case "redeemed":
      return "fas fa-gift";
    case "expired":
      return "fas fa-clock";
    default:
      return "fas fa-circle";
  }
};

const getActivityColor = (type: string) => {
  switch (type) {
    case "earned":
      return "bg-secondary/10 text-secondary";
    case "redeemed":
      return "bg-accent/10 text-accent";
    case "expired":
      return "bg-red-100 text-red-600";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

const getPointsColor = (points: number) => {
  return points > 0 ? "text-secondary" : "text-red-600";
};

export default function ActivityFeed({ transactions, loading }: ActivityFeedProps) {
  if (loading) {
    return (
      <Card className="bg-white shadow-sm border border-gray-200 mb-8">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-lg font-semibold text-gray-900">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-4 w-12" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white shadow-sm border border-gray-200 mb-8">
      <CardHeader className="border-b border-gray-200">
        <CardTitle className="text-lg font-semibold text-gray-900">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {transactions.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-history text-gray-400 text-xl"></i>
            </div>
            <p className="text-gray-600">No activity yet</p>
            <p className="text-sm text-gray-500">Start referring friends to see your activity here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.slice(0, 5).map((transaction) => (
              <div key={transaction.id} className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getActivityColor(transaction.type)}`}>
                  <i className={`${getActivityIcon(transaction.type)} text-sm`}></i>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{transaction.description}</p>
                  <p className="text-xs text-gray-500">
                    {formatDistanceToNow(new Date(transaction.createdAt), { addSuffix: true })}
                  </p>
                </div>
                <span className={`text-sm font-medium ${getPointsColor(transaction.points)}`}>
                  {transaction.points > 0 ? "+" : ""}{transaction.points}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
