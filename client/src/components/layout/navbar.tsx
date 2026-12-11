import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Menu, Sprout, Tractor, ShoppingCart, X } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";

export default function Navbar() {
  const [location] = useLocation();
  const [userType, setUserType] = useState<"farmer" | "buyer">("farmer");

  const navLinks = [
    { href: "/marketplace", label: "Marketplace", icon: "fas fa-store" },
    { href: "/insights", label: "AI Insights", icon: "fas fa-chart-line" },
    { href: "/schemes", label: "Gov Schemes", icon: "fas fa-landmark" },
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50" data-testid="navbar-main">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <Link href="/" data-testid="link-home">
              <div className="flex items-center space-x-2 cursor-pointer">
                <Sprout className="text-farm-primary text-2xl" />
                <span className="text-xl font-bold text-gray-900">Farm2Table</span>
              </div>
            </Link>
            <div className="hidden md:flex items-center space-x-1">
              <Button
                variant={userType === "farmer" ? "default" : "ghost"}
                size="sm"
                onClick={() => setUserType("farmer")}
                className={userType === "farmer" ? "bg-farm-primary hover:bg-farm-secondary text-white" : ""}
                data-testid="button-farmer-mode"
              >
                <Tractor className="mr-1 h-4 w-4" />
                Farmer
              </Button>
              <Button
                variant={userType === "buyer" ? "default" : "ghost"}
                size="sm"
                onClick={() => setUserType("buyer")}
                className={userType === "buyer" ? "bg-farm-primary hover:bg-farm-secondary text-white" : ""}
                data-testid="button-buyer-mode"
              >
                <ShoppingCart className="mr-1 h-4 w-4" />
                Buyer
              </Button>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} data-testid={`link-${link.label.toLowerCase().replace(' ', '-')}`}>
                <a className={`text-gray-700 hover:text-farm-primary transition-colors ${
                  location === link.href ? 'text-farm-primary font-medium' : ''
                }`}>
                  {link.label}
                </a>
              </Link>
            ))}
            <Button 
              className="bg-farm-primary text-white hover:bg-farm-secondary"
              data-testid="button-profile"
            >
              <Link href="/profile">
                <i className="fas fa-user mr-1"></i>Profile
              </Link>
            </Button>
          </div>
          
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" data-testid="button-mobile-menu">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-2">
                    <Sprout className="text-farm-primary text-2xl" />
                    <span className="text-xl font-bold text-gray-900">Farm2Table</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 mb-6">
                  <Button
                    variant={userType === "farmer" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setUserType("farmer")}
                    className={userType === "farmer" ? "bg-farm-primary hover:bg-farm-secondary" : ""}
                    data-testid="button-mobile-farmer-mode"
                  >
                    <Tractor className="mr-1 h-4 w-4" />
                    Farmer
                  </Button>
                  <Button
                    variant={userType === "buyer" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setUserType("buyer")}
                    className={userType === "buyer" ? "bg-farm-primary hover:bg-farm-secondary" : ""}
                    data-testid="button-mobile-buyer-mode"
                  >
                    <ShoppingCart className="mr-1 h-4 w-4" />
                    Buyer
                  </Button>
                </div>
                
                <Separator className="mb-6" />
                
                <div className="flex flex-col space-y-4 flex-1">
                  <SheetClose asChild>
                    <Link href="/" data-testid="link-mobile-home">
                      <a className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100">
                        <i className="fas fa-home text-farm-primary"></i>
                        <span>Home</span>
                      </a>
                    </Link>
                  </SheetClose>
                  
                  {navLinks.map((link) => (
                    <SheetClose key={link.href} asChild>
                      <Link href={link.href} data-testid={`link-mobile-${link.label.toLowerCase().replace(' ', '-')}`}>
                        <a className={`flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100 ${
                          location === link.href ? 'bg-farm-light text-farm-primary' : ''
                        }`}>
                          <i className={`${link.icon} ${location === link.href ? 'text-farm-primary' : 'text-gray-600'}`}></i>
                          <span>{link.label}</span>
                        </a>
                      </Link>
                    </SheetClose>
                  ))}
                </div>
                
                <Separator className="my-4" />
                
                <SheetClose asChild>
                  <Link href="/profile" data-testid="link-mobile-profile">
                    <Button className="w-full bg-farm-primary hover:bg-farm-secondary">
                      <i className="fas fa-user mr-2"></i>
                      Profile
                    </Button>
                  </Link>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
