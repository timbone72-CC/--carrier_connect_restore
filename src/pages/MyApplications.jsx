
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Briefcase,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  DollarSign,
  TrendingUp,
  Eye
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import LoadingSkeleton from "../components/LoadingSkeleton";

export default function MyApplications() {
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);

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

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ["my-applications", driverProfile?.id],
    queryFn: () => driverProfile ? base44.entities.Application.filter({ driver_id: driverProfile.id }) : [],
    enabled: !!driverProfile,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["jobs-for-applications"],
    queryFn: () => base44.entities.Job.list(),
  });

  const getJobById = (jobId) => jobs.find(j => j.id === jobId);

  const pendingApps = applications.filter(a => a.status === "pending");
  const reviewedApps = applications.filter(a => a.status === "reviewed");
  const acceptedApps = applications.filter(a => a.status === "accepted");
  const rejectedApps = applications.filter(a => a.status === "rejected");

  const getStatusIcon = (status) => {
    switch(status) {
      case "pending": return <Clock className="w-4 h-4" />;
      case "reviewed": return <Eye className="w-4 h-4" />;
      case "accepted": return <CheckCircle2 className="w-4 h-4" />;
      case "rejected": return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "reviewed": return "bg-blue-100 text-blue-800";
      case "accepted": return "bg-green-100 text-green-800";
      case "rejected": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const ApplicationCard = ({ app }) => {
    const job = getJobById(app.job_id);
    if (!job) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="hover:shadow-lg transition-all border-none shadow-md">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 bg-[#FFB703] bg-opacity-20 rounded-xl flex items-center justify-center">
                    <Briefcase className="w-6 h-6 text-[#FFB703]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{job.title}</h3>
                    <p className="text-sm text-gray-600">
                      Applied {format(new Date(app.applied_date), "MMM d, yyyy")}
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-3 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <MapPin className="w-4 h-4 text-[#FFB703]" />
                    <span>{job.origin_city}, {job.origin_state} → {job.destination_city}, {job.destination_state}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <span className="font-semibold">${job.pay_rate} {job.pay_type.replace("_", " ")}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <Badge className={getStatusColor(app.status)}>
                    {getStatusIcon(app.status)}
                    <span className="ml-1">{app.status.toUpperCase()}</span>
                  </Badge>
                  {app.match_score && (
                    <Badge variant="outline" className="bg-green-50">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {app.match_score}% Match
                    </Badge>
                  )}
                </div>

                {app.notes && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">Fleet Notes: </span>
                      {app.notes}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {app.cover_letter && (
              <div className="border-t pt-4">
                <p className="text-sm font-semibold text-gray-700 mb-2">Your Cover Letter:</p>
                <p className="text-sm text-gray-600">{app.cover_letter}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Applications</h1>
        <p className="text-gray-600">Track your job applications</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="text-2xl font-bold">{pendingApps.length}</p>
                <p className="text-xs text-gray-600">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{reviewedApps.length}</p>
                <p className="text-xs text-gray-600">Reviewed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{acceptedApps.length}</p>
                <p className="text-xs text-gray-600">Accepted</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-600" />
              <div>
                <p className="text-2xl font-bold">{rejectedApps.length}</p>
                <p className="text-xs text-gray-600">Declined</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Applications by Status */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="bg-white shadow-md">
          <TabsTrigger value="all">All ({applications.length})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({pendingApps.length})</TabsTrigger>
          <TabsTrigger value="reviewed">Reviewed ({reviewedApps.length})</TabsTrigger>
          <TabsTrigger value="accepted">Accepted ({acceptedApps.length})</TabsTrigger>
          <TabsTrigger value="rejected">Declined ({rejectedApps.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {isLoading ? (
            <LoadingSkeleton type="list" items={3} />
          ) : applications.length > 0 ? (
            applications.map(app => <ApplicationCard key={app.id} app={app} />)
          ) : (
            <Card className="shadow-lg">
              <CardContent className="p-12 text-center">
                <Briefcase className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No applications yet</h3>
                <p className="text-gray-600">Start applying to jobs to see them here</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          {isLoading ? (
            <LoadingSkeleton type="list" items={3} />
          ) : pendingApps.length > 0 ? (
            pendingApps.map(app => <ApplicationCard key={app.id} app={app} />)
          ) : (
            <Card className="shadow-lg">
              <CardContent className="p-12 text-center">
                <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600">No pending applications</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="reviewed" className="space-y-4">
          {isLoading ? (
            <LoadingSkeleton type="list" items={3} />
          ) : reviewedApps.length > 0 ? (
            reviewedApps.map(app => <ApplicationCard key={app.id} app={app} />)
          ) : (
            <Card className="shadow-lg">
              <CardContent className="p-12 text-center">
                <Eye className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600">No reviewed applications</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="accepted" className="space-y-4">
          {isLoading ? (
            <LoadingSkeleton type="list" items={3} />
          ) : acceptedApps.length > 0 ? (
            acceptedApps.map(app => <ApplicationCard key={app.id} app={app} />)
          ) : (
            <Card className="shadow-lg">
              <CardContent className="p-12 text-center">
                <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600">No accepted applications</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="rejected" className="space-y-4">
          {isLoading ? (
            <LoadingSkeleton type="list" items={3} />
          ) : rejectedApps.length > 0 ? (
            rejectedApps.map(app => <ApplicationCard key={app.id} app={app} />)
          ) : (
            <Card className="shadow-lg">
              <CardContent className="p-12 text-center">
                <XCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600">No declined applications</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
