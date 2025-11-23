
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Users,
  Briefcase,
  DollarSign,
  Calendar,
  BarChart3,
  PieChart as PieChartIcon,
  Activity
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ExportMenu from "../components/ExportMenu";
import LoadingSkeleton from "../components/LoadingSkeleton";

export default function Analytics() {
  const [user, setUser] = useState(null);
  const [fleet, setFleet] = useState(null);
  const [timeRange, setTimeRange] = useState("30d");

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
    
    const fleets = await base44.entities.Fleet.filter({ manager_id: currentUser.id });
    if (fleets.length > 0) {
      setFleet(fleets[0]);
    }
  };

  const { data: drivers = [], isLoading: driversLoading } = useQuery({
    queryKey: ["fleet-drivers-analytics", fleet?.id],
    queryFn: () => fleet ? base44.entities.Driver.filter({ fleet_id: fleet.id }) : [],
    enabled: !!fleet,
  });

  const { data: jobs = [], isLoading: jobsLoading } = useQuery({
    queryKey: ["fleet-jobs-analytics", fleet?.id],
    queryFn: () => fleet ? base44.entities.Job.filter({ fleet_id: fleet.id }) : [],
    enabled: !!fleet,
  });

  const { data: applications = [], isLoading: applicationsLoading } = useQuery({
    queryKey: ["fleet-applications-analytics", fleet?.id],
    queryFn: async () => {
      if (!fleet) return [];
      const fleetJobs = await base44.entities.Job.filter({ fleet_id: fleet.id });
      const jobIds = fleetJobs.map(j => j.id);
      const allApps = await base44.entities.Application.list();
      return allApps.filter(app => jobIds.includes(app.job_id));
    },
    enabled: !!fleet,
  });

  const isLoading = driversLoading || jobsLoading || applicationsLoading;

  // Driver growth over time
  // This would ideally be fetched based on timeRange and fleet, but for now using static data.
  const driverGrowthData = [
    { month: "Jan", drivers: 45, active: 38 },
    { month: "Feb", drivers: 52, active: 44 },
    { month: "Mar", drivers: 61, active: 52 },
    { month: "Apr", drivers: 58, active: 49 },
    { month: "May", drivers: 67, active: 58 },
    { month: "Jun", drivers: 72, active: 64 },
  ];

  // Application trends
  // This would ideally be fetched based on timeRange and fleet, but for now using static data.
  const applicationTrends = [
    { week: "Week 1", applications: 12, accepted: 5, rejected: 3 },
    { week: "Week 2", applications: 18, accepted: 8, rejected: 5 },
    { week: "Week 3", applications: 15, accepted: 7, rejected: 4 },
    { week: "Week 4", applications: 22, accepted: 11, rejected: 6 },
  ];

  // Job distribution by type
  const jobDistribution = [
    { name: "Local", value: jobs.filter(j => j.job_type === "local").length, color: "#3B82F6" },
    { name: "Regional", value: jobs.filter(j => j.job_type === "regional").length, color: "#10B981" },
    { name: "OTR", value: jobs.filter(j => j.job_type === "otr").length, color: "#8B5CF6" },
    { name: "Dedicated", value: jobs.filter(j => j.job_type === "dedicated").length, color: "#F59E0B" },
  ].filter(d => d.value > 0);

  // Pay rate distribution
  // This would ideally be derived from job data, but for now using static data.
  const payRateData = [
    { range: "$0.40-0.50", count: 12 },
    { range: "$0.50-0.60", count: 28 },
    { range: "$0.60-0.70", count: 35 },
    { range: "$0.70-0.80", count: 18 },
    { range: "$0.80+", count: 7 },
  ];

  // Trust score distribution
  const trustScoreData = [
    { range: "0-60", count: drivers.filter(d => (d.trust_score || 75) < 60).length },
    { range: "60-70", count: drivers.filter(d => (d.trust_score || 75) >= 60 && (d.trust_score || 75) < 70).length },
    { range: "70-80", count: drivers.filter(d => (d.trust_score || 75) >= 70 && (d.trust_score || 75) < 80).length },
    { range: "80-90", count: drivers.filter(d => (d.trust_score || 75) >= 80 && (d.trust_score || 75) < 90).length },
    { range: "90-100", count: drivers.filter(d => (d.trust_score || 75) >= 90).length },
  ];

  const kpis = [
    {
      title: "Total Drivers",
      value: drivers.length,
      change: "+12.5%", // Static for now
      positive: true,
      icon: Users,
    },
    {
      title: "Active Jobs",
      value: jobs.filter(j => j.status === "open").length,
      change: "+8.3%", // Static for now
      positive: true,
      icon: Briefcase,
    },
    {
      title: "Application Rate",
      value: `${applications.length > 0 ? ((applications.filter(a => a.status === "accepted").length / applications.length) * 100).toFixed(1) : 0}%`,
      change: "+5.2%", // Static for now
      positive: true,
      icon: TrendingUp,
    },
    {
      title: "Avg Match Score",
      value: applications.length > 0 
        ? Math.round(applications.reduce((sum, a) => sum + (a.match_score || 0), 0) / applications.length)
        : 0,
      change: "+3.1%", // Static for now
      positive: true,
      icon: Activity,
    },
  ];

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            <BarChart3 className="w-8 h-8 inline text-[#FFB703] mr-2" />
            Analytics Dashboard
          </h1>
          <p className="text-gray-600">Performance insights and trends</p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <ExportMenu 
            data={[...drivers, ...jobs, ...applications]}
            filename="analytics-export"
          />
        </div>
      </motion.div>

      {/* KPI Cards */}
      {isLoading ? (
        <LoadingSkeleton type="stats" />
      ) : (
        <div className="grid md:grid-cols-4 gap-6">
          {kpis.map((kpi, index) => (
            <motion.div
              key={kpi.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="shadow-lg border-none">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <kpi.icon className="w-5 h-5 text-[#FFB703]" />
                    <span className={`text-xs font-semibold ${kpi.positive ? "text-green-600" : "text-red-600"}`}>
                      {kpi.change}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mb-1">{kpi.value}</p>
                  <p className="text-xs text-gray-600">{kpi.title}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Tabs with Charts */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="drivers">Drivers</TabsTrigger>
          <TabsTrigger value="jobs">Jobs</TabsTrigger>
          <TabsTrigger value="applications">Applications</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {isLoading ? (
            <LoadingSkeleton type="card" count={2} />
          ) : (
            <>
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Driver Growth */}
                <Card className="shadow-lg border-none">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-[#FFB703]" />
                      Driver Growth Trend
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={driverGrowthData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Area type="monotone" dataKey="drivers" stackId="1" stroke="#FFB703" fill="#FFB703" fillOpacity={0.6} />
                        <Area type="monotone" dataKey="active" stackId="2" stroke="#10B981" fill="#10B981" fillOpacity={0.6} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Job Distribution */}
                <Card className="shadow-lg border-none">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChartIcon className="w-5 h-5 text-[#FFB703]" />
                      Job Type Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={jobDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {jobDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Application Trends */}
              <Card className="shadow-lg border-none">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-[#FFB703]" />
                    Application Trends
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={applicationTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="week" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="applications" stroke="#3B82F6" strokeWidth={2} />
                      <Line type="monotone" dataKey="accepted" stroke="#10B981" strokeWidth={2} />
                      <Line type="monotone" dataKey="rejected" stroke="#EF4444" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="drivers" className="space-y-6">
          {isLoading ? (
            <LoadingSkeleton type="card" count={1} />
          ) : (
            <>
              {/* Trust Score Distribution */}
              <Card className="shadow-lg border-none">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-[#FFB703]" />
                    Trust Score Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={trustScoreData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="range" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#FFB703" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="jobs" className="space-y-6">
          {isLoading ? (
            <LoadingSkeleton type="card" count={1} />
          ) : (
            <>
              {/* Pay Rate Distribution */}
              <Card className="shadow-lg border-none">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-[#FFB703]" />
                    Pay Rate Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={payRateData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="range" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#10B981" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="applications" className="space-y-6">
          {isLoading ? (
            <LoadingSkeleton type="card" count={3} />
          ) : (
            <>
              {/* Application Status */}
              <div className="grid lg:grid-cols-3 gap-6">
                <Card className="shadow-lg border-none">
                  <CardContent className="p-6 text-center">
                    <p className="text-4xl font-bold text-yellow-600 mb-2">
                      {applications.filter(a => a.status === "pending").length}
                    </p>
                    <p className="text-sm text-gray-600">Pending Review</p>
                  </CardContent>
                </Card>
                <Card className="shadow-lg border-none">
                  <CardContent className="p-6 text-center">
                    <p className="text-4xl font-bold text-green-600 mb-2">
                      {applications.filter(a => a.status === "accepted").length}
                    </p>
                    <p className="text-sm text-gray-600">Accepted</p>
                  </CardContent>
                </Card>
                <Card className="shadow-lg border-none">
                  <CardContent className="p-6 text-center">
                    <p className="text-4xl font-bold text-red-600 mb-2">
                      {applications.filter(a => a.status === "rejected").length}
                    </p>
                    <p className="text-sm text-gray-600">Rejected</p>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
