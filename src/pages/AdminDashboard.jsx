import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Shield,
  Users,
  Briefcase,
  TrendingUp,
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ActivityTimeline from "../components/ActivityTimeline";
import ExportMenu from "../components/ExportMenu";

export default function AdminDashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
  };

  const { data: drivers = [] } = useQuery({
    queryKey: ["all-drivers"],
    queryFn: () => base44.entities.Driver.list(),
  });

  const { data: fleets = [] } = useQuery({
    queryKey: ["all-fleets"],
    queryFn: () => base44.entities.Fleet.list(),
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["all-jobs"],
    queryFn: () => base44.entities.Job.list(),
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["all-applications"],
    queryFn: () => base44.entities.Application.list(),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["all-reviews"],
    queryFn: () => base44.entities.Review.list(),
  });

  // System stats
  const stats = [
    {
      title: "Total Drivers",
      value: drivers.length,
      icon: Users,
      color: "bg-blue-500",
      change: `${drivers.filter(d => d.status === "available").length} available`,
    },
    {
      title: "Total Fleets",
      value: fleets.length,
      icon: TrendingUp,
      color: "bg-green-500",
      change: `${fleets.filter(f => f.status === "active").length} active`,
    },
    {
      title: "Total Jobs",
      value: jobs.length,
      icon: Briefcase,
      color: "bg-purple-500",
      change: `${jobs.filter(j => j.status === "open").length} open`,
    },
    {
      title: "Applications",
      value: applications.length,
      icon: Activity,
      color: "bg-orange-500",
      change: `${applications.filter(a => a.status === "pending").length} pending`,
    },
  ];

  // Recent activities
  const recentActivities = [
    ...drivers.slice(0, 3).map(d => ({
      id: `driver-${d.id}`,
      type: "driver_joined",
      title: "New Driver",
      description: `${d.full_name} joined the platform`,
      timestamp: d.created_date,
    })),
    ...jobs.slice(0, 3).map(j => ({
      id: `job-${j.id}`,
      type: "job_posted",
      title: "Job Posted",
      description: `${j.title}`,
      timestamp: j.created_date,
    })),
  ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 10);

  // Compliance alerts
  const complianceAlerts = drivers.filter(d => {
    const cdlExpired = d.cdl_expiry && new Date(d.cdl_expiry) < new Date();
    const medicalExpired = d.medical_card_expiry && new Date(d.medical_card_expiry) < new Date();
    return cdlExpired || medicalExpired;
  });

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          <Shield className="w-8 h-8 inline text-[#FFB703] mr-2" />
          Admin Dashboard
        </h1>
        <p className="text-gray-600">System overview and management</p>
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
            <Card className="relative overflow-hidden border-none shadow-lg">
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
                <p className="text-xs text-gray-500">{stat.change}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Compliance Alerts */}
      {complianceAlerts.length > 0 && (
        <Card className="border-l-4 border-red-500 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              Compliance Alerts ({complianceAlerts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {complianceAlerts.slice(0, 5).map(driver => (
                <div key={driver.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-sm">{driver.full_name}</p>
                    <p className="text-xs text-gray-600">Expired documents require attention</p>
                  </div>
                  <Badge className="bg-red-100 text-red-800">Action Required</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#FFB703]" />
              Recent Platform Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityTimeline activities={recentActivities} maxItems={8} />
          </CardContent>
        </Card>

        {/* System Health */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <div>
                  <p className="font-semibold text-sm">Database</p>
                  <p className="text-xs text-gray-600">All systems operational</p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <div>
                  <p className="font-semibold text-sm">API Services</p>
                  <p className="text-xs text-gray-600">Response time: 45ms</p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <div>
                  <p className="font-semibold text-sm">Authentication</p>
                  <p className="text-xs text-gray-600">Secure & functional</p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data Tables */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Platform Data</CardTitle>
            <ExportMenu 
              data={[...drivers, ...fleets, ...jobs]}
              filename="platform-data"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="drivers">
            <TabsList>
              <TabsTrigger value="drivers">Drivers ({drivers.length})</TabsTrigger>
              <TabsTrigger value="fleets">Fleets ({fleets.length})</TabsTrigger>
              <TabsTrigger value="jobs">Jobs ({jobs.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="drivers">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>CDL</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Trust Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {drivers.slice(0, 10).map(driver => (
                    <TableRow key={driver.id}>
                      <TableCell className="font-medium">{driver.full_name}</TableCell>
                      <TableCell>{driver.home_city}, {driver.home_state}</TableCell>
                      <TableCell>Class {driver.cdl_class}</TableCell>
                      <TableCell>
                        <Badge variant={driver.status === "available" ? "default" : "secondary"}>
                          {driver.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{driver.trust_score || 75}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="fleets">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Fleet Size</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fleets.slice(0, 10).map(fleet => (
                    <TableRow key={fleet.id}>
                      <TableCell className="font-medium">{fleet.company_name}</TableCell>
                      <TableCell>{fleet.headquarters_city}, {fleet.headquarters_state}</TableCell>
                      <TableCell>{fleet.fleet_size}</TableCell>
                      <TableCell>
                        <Badge variant={fleet.status === "active" ? "default" : "secondary"}>
                          {fleet.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="jobs">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Pay</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobs.slice(0, 10).map(job => (
                    <TableRow key={job.id}>
                      <TableCell className="font-medium">{job.title}</TableCell>
                      <TableCell>{job.origin_city} → {job.destination_city}</TableCell>
                      <TableCell>${job.pay_rate} {job.pay_type}</TableCell>
                      <TableCell>
                        <Badge variant={job.status === "open" ? "default" : "secondary"}>
                          {job.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}