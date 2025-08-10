import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { memo, useMemo } from "react";

interface SidebarProps {
  activeItem?: string;
}

function Sidebar({ activeItem }: SidebarProps) {
  const [location, navigate] = useLocation();

  const menuItems = useMemo(() => [
    { id: "dashboard", label: "Dashboard", icon: "fas fa-chart-line", path: "/" },
    { id: "customers", label: "Customers", icon: "fas fa-users", path: "/customers" },
    { id: "offers", label: "Offers & Rewards", icon: "fas fa-tags", path: "/offers" },
    { id: "referrals", label: "Referrals", icon: "fas fa-share-alt", path: "/referrals" },
    { id: "settings", label: "Settings", icon: "fas fa-cog", path: "/settings" },
  ], []);

  return (
    <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg border-r border-gray-200 pt-16 z-40">
      <nav className="mt-8 px-4">
        <div className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={cn(
                "w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-3 transition-colors",
                activeItem === item.id
                  ? "bg-primary text-white"
                  : "text-gray-600 hover:bg-gray-100"
              )}
            >
              <i className={item.icon}></i>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default memo(Sidebar);