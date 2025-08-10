import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import Landing from "@/pages/landing";
import BusinessDashboard from "@/pages/business-dashboard";
import BusinessSetup from "@/pages/business-setup";
import Customers from "@/pages/customers";
import Offers from "@/pages/offers";
import Referrals from "@/pages/referrals";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";

function Router() {
  const { user, isAuthenticated, isLoading } = useAuth();

  // Check if user has a business profile
  const { data: businessProfile, isLoading: isLoadingBusiness } = useQuery({
    queryKey: ["/api/business/profile"],
    enabled: isAuthenticated,
    retry: false,
  });

  if (isLoading || (isAuthenticated && isLoadingBusiness)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-seedling text-white text-sm"></i>
          </div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={BusinessDashboard} />
          <Route path="/business/setup" component={BusinessSetup} />
          <Route path="/customers" component={Customers} />
          <Route path="/offers" component={Offers} />
          <Route path="/referrals" component={Referrals} />
          <Route path="/settings" component={Settings} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;