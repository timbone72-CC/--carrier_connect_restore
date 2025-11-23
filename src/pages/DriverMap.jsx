import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { MapPin, Briefcase, Navigation, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import MapView from "../components/MapView";

export default function DriverMap() {
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);
  const [showNearbyJobs, setShowNearbyJobs] = useState(true);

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

  const { data: jobs = [] } = useQuery({
    queryKey: ["available-jobs"],
    queryFn: () => base44.entities.Job.filter({ status: "open" }),
  });

  // Filter jobs near driver's home location (simplified - in production use proper distance calc)
  const nearbyJobs = driverProfile 
    ? jobs.filter(job => 
        job.origin_state === driverProfile.home_state ||
        job.destination_state === driverProfile.home_state
      )
    : jobs;

  const drivers = driverProfile ? [driverProfile] : [];

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Job Map</h1>
        <p className="text-gray-600">Explore available jobs near your location</p>
      </motion.div>

      {/* Stats & Controls */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="shadow-lg border-none">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Your Location</p>
                  <p className="text-lg font-bold text-gray-900">
                    {driverProfile?.home_city}, {driverProfile?.home_state}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-none">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Available Jobs</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {showNearbyJobs ? nearbyJobs.length : jobs.length}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="show-nearby"
                  checked={showNearbyJobs}
                  onCheckedChange={setShowNearbyJobs}
                />
                <Label htmlFor="show-nearby" className="text-sm">Nearby only</Label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Map */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Navigation className="w-5 h-5 text-[#FFB703]" />
            Job Opportunities Map
          </CardTitle>
        </CardHeader>
        <CardContent>
          <MapView
            drivers={drivers}
            jobs={showNearbyJobs ? nearbyJobs : jobs}
            showDrivers={true}
            showJobs={true}
            height="600px"
          />
        </CardContent>
      </Card>

      {/* Nearby Jobs List */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#FFB703]" />
            Jobs in Your Area ({nearbyJobs.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {nearbyJobs.slice(0, 5).map((job) => (
              <div
                key={job.id}
                className="p-4 rounded-lg border border-gray-200 hover:border-[#FFB703] transition-colors"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-900">{job.title}</h3>
                  <Badge className="bg-green-100 text-green-800">
                    ${job.pay_rate}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>
                    <MapPin className="w-3 h-3 inline mr-1" />
                    {job.origin_city}, {job.origin_state} → {job.destination_city}, {job.destination_state}
                  </span>
                  {job.miles && <span>{job.miles} miles</span>}
                </div>
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline" className="text-xs">
                    {job.job_type?.toUpperCase()}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {job.load_type?.replace("_", " ")}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="text-lg">Map Guide</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-semibold mb-2">Your Location</p>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">
                  👤
                </div>
                <span>This is where you're based</span>
              </div>
            </div>
            <div>
              <p className="font-semibold mb-2">Job Routes</p>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">
                    📍
                  </div>
                  <span>Pick-up location</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">
                    🎯
                  </div>
                  <span>Drop-off location</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}