import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Home, Store, TrendingUp, Landmark, Bot } from "lucide-react";

export default function MobileNav() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/marketplace", icon: Store, label: "Market" },
    { href: "/insights", icon: TrendingUp, label: "Insights" },
    { href: "/schemes", icon: Landmark, label: "Schemes" },
    { href: "/ai-chat", icon: Bot, label: "AI Chat" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden z-50" data-testid="mobile-nav">
      <div className="grid grid-cols-5 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href;
          
          return (
            <Link key={item.href} href={item.href} data-testid={`link-mobile-nav-${item.label.toLowerCase()}`}>
              <Button
                variant="ghost"
                className={`flex flex-col items-center py-2 h-auto ${
                  isActive ? 'text-farm-primary' : 'text-gray-600'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-farm-primary' : 'text-gray-600'}`} />
                <span className="text-xs mt-1">{item.label}</span>
              </Button>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
