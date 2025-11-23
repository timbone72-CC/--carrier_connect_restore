
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import {
  Briefcase,
  TrendingUp,
  Award,
  Clock,
  DollarSign,
  MapPin,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Sparkles
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import TrustScoreGauge from "../components/TrustScoreGauge";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { format } from "date-fns";

export default function DriverDashboard() {
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
    
    // Try to load driver profile
    const drivers = await base44.entities.Driver.filter({ user_id: currentUser.id });
    if (drivers.length > 0) {
      setDriverProfile(drivers[0]);
    }
  };

  const { data: applications = [], isLoading: applicationsLoading } = useQuery({
    queryKey: ["my-applications", driverProfile?.id],
    queryFn: () => driverProfile ? base44.entities.Application.filter({ driver_id: driverProfile.id }) : [],
    enabled: !!driverProfile,
  });

  const { data: reviews = [], isLoading: reviewsLoading } = useQuery({
    queryKey: ["my-reviews", driverProfile?.id],
    queryFn: () => driverProfile ? base44.entities.Review.filter({ driver_id: driverProfile.id }) : [],
    enabled: !!driverProfile,
  });

  const stats = [
    {
      title: "Active Applications",
      value: applications.filter(app => app.status === "pending").length,
      icon: Briefcase,
      color: "bg-blue-500",
      trend: "+2 this week"
    },
    {
      title: "Profile Views",
      value: "47",
      icon: TrendingUp,
      color: "bg-green-500",
      trend: "+12% this month"
    },
    {
      title: "Total Reviews",
      value: reviews.length,
      icon: Award,
      color: "bg-purple-500",
      trend: `Avg ${reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 0}★`
    },
    {
      title: "Days Active",
      value: driverProfile ? Math.floor((Date.now() - new Date(driverProfile.created_date).getTime()) / (1000 * 60 * 60 * 24)) : 0,
      icon: Clock,
      color: "bg-orange-500",
      trend: "Since joining"
    }
  ];

  const recentApplications = applications.slice(0, 3);

  const complianceItems = [
    {
      label: "CDL Expiry",
      date: driverProfile?.cdl_expiry,
      status: driverProfile?.cdl_expiry && new Date(driverProfile.cdl_expiry) > new Date() ? "valid" : "expired"
    },
    {
      label: "Medical Card",
      date: driverProfile?.medical_card_expiry,
      status: driverProfile?.medical_card_expiry && new Date(driverProfile.medical_card_expiry) > new Date() ? "valid" : "expired"
    }
  ];

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#0D1B2A] to-[#1B2B3A] rounded-2xl p-8 text-white"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">
              Welcome back, {user?.full_name || "Driver"}! 👋
            </h1>
            <p className="text-gray-300">
              You're on track to 5-star status. Keep up the great work!
            </p>
          </div>
          <div className="flex gap-3">
            <div className="flex flex-col items-center gap-2">
              <TrustScoreGauge score={driverProfile?.trust_score || 75} size={140} />
            </div>
            <Link to={createPageUrl("AIRecommendations")}>
              <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                <Sparkles className="w-4 h-4 mr-2" />
                AI Insights
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="relative overflow-hidden border-none shadow-lg hover:shadow-xl transition-shadow">
              <div className={`absolute top-0 right-0 w-32 h-32 ${stat.color} opacity-10 rounded-full transform translate-x-8 -translate-y-8`} />
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.color} bg-opacity-20`}>
                    <stat.icon className={`w-5 h-5 ${stat.color.replace('bg-', 'text-')}`} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {stat.value}
                </div>
                <p className="text-xs text-gray-500">{stat.trend}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Applications */}
        <Card className="lg:col-span-2 shadow-lg border-none">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#FFB703]" />
                Recent Applications
              </CardTitle>
              <Link to={createPageUrl("MyApplications")}>
                <Button variant="ghost" size="sm" className="text-[#FFB703] hover:text-[#FFB703]">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {applicationsLoading ? (
              <LoadingSkeleton type="list" items={3} />
            ) : recentApplications.length > 0 ? (
              <div className="space-y-3">
                {recentApplications.map((app) => (
                  <div
                    key={app.id}
                    className="p-4 rounded-lg border border-gray-200 hover:border-[#FFB703] transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-gray-900">
                        Job #{app.job_id.substring(0, 8)}
                      </h3>
                      <Badge
                        className={
                          app.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : app.status === "accepted"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }
                      >
                        {app.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      Applied {format(new Date(app.applied_date), "MMM d, yyyy")}
                    </p>
                    {app.match_score && (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-[#FFB703] h-2 rounded-full"
                            style={{ width: `${app.match_score}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-600">{app.match_score}% match</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No applications yet</p>
                <Link to={createPageUrl("JobBoard")}>
                  <Button className="mt-3 bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]">
                    Browse Jobs
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Compliance Status */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              Compliance Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {complianceItems.map((item) => (
                <div key={item.label} className="flex justify-between items-center p-3 rounded-lg bg-gray-50">
                  <div>
                    <p className="font-medium text-sm text-gray-900">{item.label}</p>
                    <p className="text-xs text-gray-500">
                      {item.date ? format(new Date(item.date), "MMM d, yyyy") : "Not set"}
                    </p>
                  </div>
                  {item.status === "valid" ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-500" />
                  )}
                </div>
              ))}
              
              <Link to={createPageUrl("DriverProfile")}>
                <Button variant="outline" className="w-full mt-4">
                  Update Documents
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <Link to={createPageUrl("JobBoard")}>
              <Button className="w-full h-20 bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A] flex flex-col gap-2">
                <Briefcase className="w-6 h-6" />
                <span>Find Jobs</span>
              </Button>
            </Link>
            <Link to={createPageUrl("DriverProfile")}>
              <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                <Award className="w-6 h-6" />
                <span>Update Profile</span>
              </Button>
            </Link>
            <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
              <Calendar className="w-6 h-6" />
              <span>View Calendar</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
