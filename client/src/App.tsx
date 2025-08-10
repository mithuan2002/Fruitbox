import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { lazy, Suspense } from "react";

// Lazy load all pages
const Landing = lazy(() => import("@/pages/landing"));
const BusinessDashboard = lazy(() => import("@/pages/business-dashboard"));
const BusinessSetup = lazy(() => import("@/pages/business-setup"));
const Customers = lazy(() => import("@/pages/customers"));
const Offers = lazy(() => import("@/pages/offers"));
const Referrals = lazy(() => import("@/pages/referrals"));
const Settings = lazy(() => import("@/pages/settings"));
const NotFound = lazy(() => import("@/pages/not-found"));

// Lightweight loading component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
  </div>
);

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
    <Suspense fallback={<PageLoader />}>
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
    </Suspense>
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