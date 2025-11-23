
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import {
  Users,
  Briefcase,
  TrendingUp,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Plus,
  MapPin,
  Clock,
  Star
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import MapView from "../components/MapView";
import ExportMenu from "../components/ExportMenu";
import ActivityTimeline from "../components/ActivityTimeline";
import LoadingSkeleton from "../components/LoadingSkeleton";

export default function FleetDashboard() {
  const [user, setUser] = useState(null);
  const [fleet, setFleet] = useState(null);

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
    queryKey: ["fleet-drivers", fleet?.id],
    queryFn: () => fleet ? base44.entities.Driver.filter({ fleet_id: fleet.id }) : [],
    enabled: !!fleet,
  });

  const { data: jobs = [], isLoading: jobsLoading } = useQuery({
    queryKey: ["fleet-jobs", fleet?.id],
    queryFn: () => fleet ? base44.entities.Job.filter({ fleet_id: fleet.id }) : [],
    enabled: !!fleet,
  });

  const { data: applications = [], isLoading: applicationsLoading } = useQuery({
    queryKey: ["fleet-applications", fleet?.id],
    queryFn: async () => {
      if (!fleet) return [];
      const fleetJobs = await base44.entities.Job.filter({ fleet_id: fleet.id });
      const jobIds = fleetJobs.map(j => j.id);
      const allApps = await base44.entities.Application.list();
      return allApps.filter(app => jobIds.includes(app.job_id));
    },
    enabled: !!fleet,
  });

  // Generate recent activities
  const recentActivities = [
    ...applications.slice(0, 3).map(app => ({
      id: `app-${app.id}`,
      type: "application_received",
      title: "New Application",
      description: `Application received for job #${app.job_id.substring(0, 8)}`,
      timestamp: app.created_date,
    })),
    ...jobs.slice(0, 2).map(job => ({
      id: `job-${job.id}`,
      type: "job_posted",
      title: "Job Posted",
      description: `${job.title} posted`,
      timestamp: job.created_date,
    })),
  ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  const stats = [
    {
      title: "Active Drivers",
      value: drivers.filter(d => d.status === "employed").length,
      total: drivers.length,
      icon: Users,
      color: "bg-blue-500",
      trend: "+3 this month"
    },
    {
      title: "Open Jobs",
      value: jobs.filter(j => j.status === "open").length,
      total: jobs.length,
      icon: Briefcase,
      color: "bg-green-500",
      trend: `${jobs.filter(j => j.status === "filled").length} filled`
    },
    {
      title: "Pending Applications",
      value: applications.filter(a => a.status === "pending").length,
      total: applications.length,
      icon: TrendingUp,
      color: "bg-purple-500",
      trend: "Needs review"
    },
    {
      title: "Avg Driver Score",
      value: drivers.length > 0 ? Math.round(drivers.reduce((sum, d) => sum + (d.trust_score || 75), 0) / drivers.length) : 0,
      icon: Star,
      color: "bg-orange-500",
      trend: "Trust rating"
    }
  ];

  const topDrivers = [...drivers]
    .sort((a, b) => (b.trust_score || 0) - (a.trust_score || 0))
    .slice(0, 5);

  const recentApplications = applications.slice(0, 5);

  const jobTypeData = [
    { name: "Local", value: jobs.filter(j => j.job_type === "local").length, color: "#3B82F6" },
    { name: "Regional", value: jobs.filter(j => j.job_type === "regional").length, color: "#10B981" },
    { name: "OTR", value: jobs.filter(j => j.job_type === "otr").length, color: "#8B5CF6" },
    { name: "Dedicated", value: jobs.filter(j => j.job_type === "dedicated").length, color: "#F59E0B" }
  ].filter(d => d.value > 0);

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#0D1B2A] to-[#1B2B3A] rounded-2xl p-8 text-white"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              {fleet?.company_name || "Fleet Dashboard"}
            </h1>
            <p className="text-gray-300">
              Manage your fleet operations and driver network
            </p>
          </div>
          <div className="flex gap-3">
            <Link to={createPageUrl("JobManagement")}>
              <Button className="bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]">
                <Plus className="w-4 h-4 mr-2" />
                Post Job
              </Button>
            </Link>
            <Link to={createPageUrl("DriverDiscovery")}>
              <Button variant="outline" className="bg-white text-[#0D1B2A] hover:bg-gray-100">
                <Users className="w-4 h-4 mr-2" />
                Find Drivers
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
                  {stat.total && <span className="text-lg text-gray-400">/{stat.total}</span>}
                </div>
                <p className="text-xs text-gray-500">{stat.trend}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick Map Preview */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#FFB703]" />
              Fleet Overview Map
            </CardTitle>
            <Link to={createPageUrl("FleetMap")}>
              <Button variant="ghost" size="sm" className="text-[#FFB703]">
                Full Screen View
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {driversLoading || jobsLoading ? (
            <div className="h-[400px] flex items-center justify-center">
              <LoadingSkeleton type="card" count={1} />
            </div>
          ) : (
            <MapView
              drivers={drivers.slice(0, 10)}
              jobs={jobs.slice(0, 5)}
              showDrivers={true}
              showJobs={true}
              height="400px"
            />
          )}
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Job Distribution */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#FFB703]" />
              Job Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {jobTypeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={jobTypeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {jobTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[200px] flex items-center justify-center text-gray-400">
                No jobs posted yet
              </div>
            )}
            <div className="mt-4 space-y-2">
              {jobTypeData.map((item) => (
                <div key={item.name} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span>{item.name}</span>
                  </div>
                  <span className="font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Drivers */}
        <Card className="lg:col-span-2 shadow-lg border-none">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-[#FFB703]" />
                Top Performers
              </CardTitle>
              <Link to={createPageUrl("MyDrivers")}>
                <Button variant="ghost" size="sm" className="text-[#FFB703]">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {topDrivers.length > 0 ? (
              <div className="space-y-3">
                {topDrivers.map((driver, index) => (
                  <div
                    key={driver.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:border-[#FFB703] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#FFB703] bg-opacity-20 rounded-full flex items-center justify-center">
                        <span className="font-bold text-[#FFB703]">#{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{driver.full_name}</p>
                        <p className="text-xs text-gray-500">
                          {driver.years_experience || 0} years exp • {driver.cdl_class} CDL
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-green-100 text-green-800">
                        <Star className="w-3 h-3 mr-1" />
                        {driver.trust_score || 75}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No drivers yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Applications with Export */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#FFB703]" />
              Recent Applications
            </CardTitle>
            <ExportMenu 
              data={applications} 
              filename="fleet-applications"
              columns={["driver_id", "job_id", "status", "applied_date", "match_score"]}
            />
          </div>
        </CardHeader>
        <CardContent>
          {applicationsLoading ? (
            <LoadingSkeleton type="table" rows={5} columns={6} />
          ) : recentApplications.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Driver</TableHead>
                  <TableHead>Job</TableHead>
                  <TableHead>Applied</TableHead>
                  <TableHead>Match Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentApplications.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell className="font-medium">
                      Driver #{app.driver_id.substring(0, 8)}
                    </TableCell>
                    <TableCell>Job #{app.job_id.substring(0, 8)}</TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {new Date(app.applied_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {app.match_score ? (
                        <Badge variant="outline" className="bg-green-50">
                          {app.match_score}%
                        </Badge>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell>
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
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline">
                        Review
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <TrendingUp className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No applications received yet</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Timeline */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#FFB703]" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ActivityTimeline activities={recentActivities} maxItems={5} />
        </CardContent>
      </Card>
    </div>
  );
}
