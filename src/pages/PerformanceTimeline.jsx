import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { TrendingUp, Award, Briefcase, Star, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function PerformanceTimeline() {
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);
  const [timeRange, setTimeRange] = useState("6m");

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
    
    const drivers = await base44.entities.Driver.filter({ user_id: currentUser.id });
    if (drivers.length > 0) {
      setDriverProfile(drivers[0]);
    }
  };

  const { data: reviews = [] } = useQuery({
    queryKey: ["driver-reviews", driverProfile?.id],
    queryFn: () => driverProfile ? base44.entities.Review.filter({ driver_id: driverProfile.id }) : [],
    enabled: !!driverProfile,
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["driver-applications", driverProfile?.id],
    queryFn: () => driverProfile ? base44.entities.Application.filter({ driver_id: driverProfile.id }) : [],
    enabled: !!driverProfile,
  });

  // Generate performance data over time
  const performanceData = [
    { month: "Jan", trustScore: 72, applications: 2, reviews: 1 },
    { month: "Feb", trustScore: 75, applications: 3, reviews: 2 },
    { month: "Mar", trustScore: 78, applications: 4, reviews: 2 },
    { month: "Apr", trustScore: 80, applications: 3, reviews: 3 },
    { month: "May", trustScore: 82, applications: 5, reviews: 3 },
    { month: "Jun", trustScore: 85, applications: 4, reviews: 4 },
  ];

  // Category ratings over time
  const categoryData = [
    { month: "Jan", professionalism: 4.2, reliability: 4.0, safety: 4.3, communication: 4.1 },
    { month: "Feb", professionalism: 4.3, reliability: 4.2, safety: 4.4, communication: 4.2 },
    { month: "Mar", professionalism: 4.5, reliability: 4.3, safety: 4.5, communication: 4.3 },
    { month: "Apr", professionalism: 4.6, reliability: 4.5, safety: 4.6, communication: 4.4 },
    { month: "May", professionalism: 4.7, reliability: 4.6, safety: 4.7, communication: 4.6 },
    { month: "Jun", professionalism: 4.8, reliability: 4.7, safety: 4.8, communication: 4.7 },
  ];

  // Milestones
  const milestones = [
    {
      date: "2024-01-15",
      title: "First Job Completed",
      description: "Successfully completed first job with 5-star rating",
      icon: Briefcase,
      color: "bg-blue-500",
    },
    {
      date: "2024-03-20",
      title: "Reached 80 Trust Score",
      description: "Trust score increased to 80 through consistent performance",
      icon: TrendingUp,
      color: "bg-green-500",
    },
    {
      date: "2024-05-10",
      title: "100 Applications Milestone",
      description: "Reached 100 job applications with 45% acceptance rate",
      icon: Award,
      color: "bg-purple-500",
    },
    {
      date: "2024-06-01",
      title: "Top Performer Badge",
      description: "Earned top performer status in fleet",
      icon: Star,
      color: "bg-yellow-500",
    },
  ];

  const stats = [
    {
      title: "Current Trust Score",
      value: driverProfile?.trust_score || 75,
      change: "+12 pts",
      positive: true,
    },
    {
      title: "Total Applications",
      value: applications.length,
      change: "+15 this month",
      positive: true,
    },
    {
      title: "Reviews Received",
      value: reviews.length,
      change: `${reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 0}★ avg`,
      positive: true,
    },
    {
      title: "Acceptance Rate",
      value: applications.length > 0 ? `${Math.round((applications.filter(a => a.status === "accepted").length / applications.length) * 100)}%` : "0%",
      change: "+5% this month",
      positive: true,
    },
  ];

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            <TrendingUp className="w-8 h-8 inline text-[#FFB703] mr-2" />
            Performance Timeline
          </h1>
          <p className="text-gray-600">Track your career progress and achievements</p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3m">Last 3 months</SelectItem>
            <SelectItem value="6m">Last 6 months</SelectItem>
            <SelectItem value="1y">Last year</SelectItem>
            <SelectItem value="all">All time</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="shadow-lg border-none">
              <CardContent className="p-6">
                <p className="text-sm text-gray-600 mb-2">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
                <p className={`text-xs ${stat.positive ? "text-green-600" : "text-red-600"}`}>
                  {stat.change}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Trust Score Trend */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#FFB703]" />
            Trust Score Progression
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="trustScore"
                stroke="#FFB703"
                fill="#FFB703"
                fillOpacity={0.6}
                name="Trust Score"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Category Ratings */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5 text-[#FFB703]" />
            Performance Categories
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis domain={[0, 5]} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="professionalism" stroke="#3B82F6" strokeWidth={2} />
              <Line type="monotone" dataKey="reliability" stroke="#10B981" strokeWidth={2} />
              <Line type="monotone" dataKey="safety" stroke="#EF4444" strokeWidth={2} />
              <Line type="monotone" dataKey="communication" stroke="#8B5CF6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Activity Timeline */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[#FFB703]" />
            Activity Over Time
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="applications" fill="#3B82F6" name="Applications" />
              <Bar dataKey="reviews" fill="#10B981" name="Reviews" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Milestones */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#FFB703]" />
            Career Milestones
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {milestones.map((milestone, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-4"
              >
                <div className="flex flex-col items-center">
                  <div className={`p-3 rounded-full ${milestone.color} bg-opacity-20`}>
                    <milestone.icon className={`w-5 h-5 ${milestone.color.replace('bg-', 'text-')}`} />
                  </div>
                  {index < milestones.length - 1 && (
                    <div className="w-0.5 h-full bg-gray-200 mt-2" />
                  )}
                </div>
                <div className="flex-1 pb-8">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-gray-900">{milestone.title}</h3>
                    <Badge variant="outline" className="text-xs">
                      <Calendar className="w-3 h-3 mr-1" />
                      {new Date(milestone.date).toLocaleDateString()}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">{milestone.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}