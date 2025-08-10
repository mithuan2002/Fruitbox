import { useState } from "react";
import { cn } from "@/lib/utils";

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: "fas fa-chart-line", active: true },
  { id: "customers", label: "Customers", icon: "fas fa-users" },
  { id: "offers", label: "Offers & Coupons", icon: "fas fa-tags" },
  { id: "referrals", label: "Referrals", icon: "fas fa-share-alt" },
  { id: "settings", label: "Settings", icon: "fas fa-cog" },
];

export default function Sidebar() {
  const [activeItem, setActiveItem] = useState("dashboard");

  return (
    <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg border-r border-gray-200 pt-16 z-40">
      <nav className="mt-8 px-4">
        <div className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveItem(item.id)}
              className={cn(
                "w-full text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center space-x-3 transition-colors",
                activeItem === item.id || item.active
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
