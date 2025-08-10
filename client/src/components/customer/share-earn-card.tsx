import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ShareEarnCardProps {
  referralCode: string;
  pointsPerReferral: number;
}

export default function ShareEarnCard({ referralCode, pointsPerReferral }: ShareEarnCardProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const shareReferralMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/customer/share-referral", {});
    },
    onSuccess: () => {
      toast({
        title: "SMS Sent",
        description: "Your referral code has been sent via SMS!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send SMS",
        variant: "destructive",
      });
    },
  });

  const copyReferralCode = async () => {
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Referral code copied to clipboard",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy referral code",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="bg-white shadow-sm border border-gray-200">
      <CardContent className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
            <i className="fas fa-share-alt text-primary"></i>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Share & Earn</h3>
            <p className="text-sm text-gray-600">Get {pointsPerReferral} points per referral</p>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-xs text-gray-500 mb-1">Your Referral Code</p>
            <div className="flex items-center space-x-2">
              <code className="text-sm font-mono bg-white px-2 py-1 rounded border flex-1">
                {referralCode}
              </code>
              <Button
                variant="ghost"
                size="sm"
                onClick={copyReferralCode}
                className="text-primary hover:text-blue-700 hover:bg-primary/10"
              >
                <i className={`fas ${copied ? "fa-check" : "fa-copy"}`}></i>
              </Button>
            </div>
          </div>
          
          <Button 
            onClick={() => shareReferralMutation.mutate()}
            disabled={shareReferralMutation.isPending}
            className="w-full bg-primary hover:bg-blue-700"
          >
            {shareReferralMutation.isPending ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Sending...
              </>
            ) : (
              <>
                <i className="fas fa-sms mr-2"></i>
                Share via SMS
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
