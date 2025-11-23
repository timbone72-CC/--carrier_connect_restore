import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import {
  Truck,
  LayoutDashboard,
  Briefcase,
  Users,
  Award,
  Settings,
  LogOut,
  Menu,
  User,
  ShieldCheck,
  TrendingUp,
  FileText,
  MapPin,
  Mail,
  CalendarIcon
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import UserAvatar from "../components/UserAvatar";
import QuickActionButton from "../components/QuickActionButton";
import NotificationCenter from "../components/NotificationCenter";
import KeyboardShortcuts from "../components/KeyboardShortcuts";
import ErrorBoundary from "../components/ErrorBoundary";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState("driver");

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      setUserRole(
        currentUser.role === "admin"
          ? "admin"
          : currentUser.role === "fleet_manager"
          ? "fleet_manager"
          : "driver"
      );
    } catch (error) {
      console.error("User not authenticated");
    }
  };

  const driverNavItems = [
    { title: "Dashboard", url: createPageUrl("DriverDashboard"), icon: LayoutDashboard },
    { title: "Find Jobs", url: createPageUrl("JobBoard"), icon: Briefcase },
    { title: "Job Map", url: createPageUrl("DriverMap"), icon: MapPin },
    { title: "My Applications", url: createPageUrl("MyApplications"), icon: FileText },
    { title: "My Profile", url: createPageUrl("DriverProfile"), icon: User },
    { title: "Messages", url: createPageUrl("Messages"), icon: Mail },
    { title: "Calendar", url: createPageUrl("Calendar"), icon: CalendarIcon },
    { title: "Reviews", url: createPageUrl("DriverReviews"), icon: Award },
    { title: "Documents", url: createPageUrl("Documents"), icon: FileText },
  ];

  const fleetManagerNavItems = [
    { title: "Dashboard", url: createPageUrl("FleetDashboard"), icon: TrendingUp },
    { title: "Fleet Map", url: createPageUrl("FleetMap"), icon: MapPin },
    { title: "Analytics", url: createPageUrl("Analytics"), icon: TrendingUp },
    { title: "Post Jobs", url: createPageUrl("JobManagement"), icon: Briefcase },
    { title: "Find Drivers", url: createPageUrl("DriverDiscovery"), icon: Users },
    { title: "My Drivers", url: createPageUrl("MyDrivers"), icon: ShieldCheck },
    { title: "Messages", url: createPageUrl("Messages"), icon: Mail },
    { title: "Calendar", url: createPageUrl("Calendar"), icon: CalendarIcon },
    { title: "Compliance", url: createPageUrl("ComplianceDashboard"), icon: ShieldCheck },
  ];

  const adminNavItems = [
    { title: "Admin Dashboard", url: createPageUrl("AdminDashboard"), icon: ShieldCheck },
    { title: "Analytics", url: createPageUrl("Analytics"), icon: TrendingUp },
    { title: "User Management", url: createPageUrl("UserManagement"), icon: Users },
    { title: "All Jobs", url: createPageUrl("JobManagement"), icon: Briefcase },
  ];

  const getNavigationItems = () => {
    if (userRole === "admin") return adminNavItems;
    if (userRole === "fleet_manager") return fleetManagerNavItems;
    return driverNavItems;
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  const navigationItems = getNavigationItems();

  return (
    <ErrorBoundary>
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-[#F5F6FA]">
          <style>{`
            :root {
              --color-primary: #0D1B2A;
              --color-accent: #FFB703;
              --color-bg: #F5F6FA;
              --color-card: #FFFFFF;
              --color-text: #1F2937;
              --color-text-muted: #6B7280;
            }
          `}</style>

          <Sidebar className="border-r border-gray-200 bg-[#0D1B2A]">
            <SidebarHeader className="border-b border-gray-700 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#FFB703] rounded-xl flex items-center justify-center">
                  <Truck className="w-6 h-6 text-[#0D1B2A]" />
                </div>
                <div>
                  <h2 className="font-bold text-white text-lg">CarrierConnect</h2>
                  <p className="text-xs text-gray-400">AI Co-Pilot</p>
                </div>
              </div>
            </SidebarHeader>

            <SidebarContent className="p-2">
              <SidebarGroup>
                <SidebarGroupLabel className="text-xs font-medium text-gray-400 uppercase tracking-wider px-2 py-2">
                  Navigation
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {navigationItems.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                          asChild
                          className={`hover:bg-[#FFB703] hover:bg-opacity-20 hover:text-[#FFB703] transition-all duration-200 rounded-lg mb-1 ${
                            location.pathname === item.url
                              ? "bg-[#FFB703] bg-opacity-20 text-[#FFB703] border-l-4 border-[#FFB703]"
                              : "text-gray-300"
                          }`}
                        >
                          <Link to={item.url} className="flex items-center gap-3 px-3 py-2.5">
                            <item.icon className="w-5 h-5" />
                            <span className="font-medium">{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>

              {userRole === "driver" && (
                <SidebarGroup className="mt-4">
                  <SidebarGroupLabel className="text-xs font-medium text-gray-400 uppercase tracking-wider px-2 py-2">
                    Quick Stats
                  </SidebarGroupLabel>
                  <SidebarGroupContent>
                    <div className="px-3 py-2 space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Trust Score</span>
                        <Badge className="bg-green-600 text-white">85</Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Applications</span>
                        <Badge className="bg-blue-600 text-white">3</Badge>
                      </div>
                    </div>
                  </SidebarGroupContent>
                </SidebarGroup>
              )}
            </SidebarContent>

            <SidebarFooter className="border-t border-gray-700 p-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-3 w-full hover:bg-gray-800 rounded-lg p-2 transition-colors">
                    <UserAvatar user={user} size="sm" />
                    <div className="flex-1 text-left min-w-0">
                      <p className="font-medium text-white text-sm truncate">
                        {user?.full_name || "User"}
                      </p>
                      <p className="text-xs text-gray-400 truncate capitalize">
                        {userRole.replace("_", " ")}
                      </p>
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem>
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarFooter>
          </Sidebar>

          <main className="flex-1 flex flex-col">
            <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="lg:hidden">
                  <Button variant="ghost" size="icon">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SidebarTrigger>
                <h1 className="text-xl font-semibold text-gray-800 hidden sm:block">
                  {currentPageName || "Dashboard"}
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <NotificationCenter />
                <Link to={createPageUrl("Settings")}>
                  <Button variant="ghost" size="icon">
                    <Settings className="w-5 h-5" />
                  </Button>
                </Link>
              </div>
            </header>

            <div className="flex-1 overflow-auto">{children}</div>
          </main>

          <QuickActionButton userRole={userRole} />
          <KeyboardShortcuts />
        </div>
      </SidebarProvider>
    </ErrorBoundary>
  );
}
