
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/authUtils';

export default function PhoneAccess() {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleCheckPoints = async () => {
    if (!phone.trim()) {
      toast({
        title: "Error",
        description: "Please enter your phone number",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await apiRequest("POST", "/api/sms/check-points", { phone });
      toast({
        title: "Success",
        description: "Your points balance has been sent to your phone!",
      });
      setPhone('');
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Failed to send points balance",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-gray-900">
            Check Your Points
          </CardTitle>
          <p className="text-gray-600">
            Enter your phone number to receive your points balance and available offers via SMS
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium text-gray-700">
              Phone Number
            </label>
            <Input
              id="phone"
              type="tel"
              placeholder="+1 (555) 123-4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full"
            />
          </div>
          
          <Button 
            onClick={handleCheckPoints}
            disabled={loading}
            className="w-full"
          >
            {loading ? "Sending..." : "Get Points Balance"}
          </Button>
          
          <div className="text-center text-sm text-gray-500 space-y-2">
            <p>📱 You'll receive an SMS with:</p>
            <ul className="text-xs space-y-1">
              <li>• Your current points balance</li>
              <li>• Your personal referral code</li>
              <li>• Available offers you can redeem</li>
            </ul>
          </div>
          
          <div className="border-t pt-4">
            <h3 className="font-semibold text-gray-900 mb-2">How it works:</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p>1. Make a purchase at any participating business</p>
              <p>2. Earn points automatically via SMS</p>
              <p>3. Share your referral code to earn bonus points</p>
              <p>4. Text offer codes to redeem rewards</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
