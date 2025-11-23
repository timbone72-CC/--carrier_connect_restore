import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { MapPin, Truck, Briefcase, Filter, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import MapView from "../components/MapView";

export default function FleetMap() {
  const [user, setUser] = useState(null);
  const [fleet, setFleet] = useState(null);
  const [showDrivers, setShowDrivers] = useState(true);
  const [showJobs, setShowJobs] = useState(true);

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

  const { data: drivers = [] } = useQuery({
    queryKey: ["fleet-drivers", fleet?.id],
    queryFn: () => fleet ? base44.entities.Driver.filter({ fleet_id: fleet.id }) : [],
    enabled: !!fleet,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["fleet-jobs", fleet?.id],
    queryFn: () => fleet ? base44.entities.Job.filter({ fleet_id: fleet.id }) : [],
    enabled: !!fleet,
  });

  const activeDrivers = drivers.filter(d => d.status === "employed");
  const openJobs = jobs.filter(j => j.status === "open");

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Fleet Map View</h1>
        <p className="text-gray-600">Visualize your drivers and job routes across the USA</p>
      </motion.div>

      {/* Stats & Controls */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="shadow-lg border-none">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Active Drivers</p>
                  <p className="text-2xl font-bold text-gray-900">{activeDrivers.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="show-drivers"
                  checked={showDrivers}
                  onCheckedChange={setShowDrivers}
                />
                <Label htmlFor="show-drivers" className="text-sm">Show on map</Label>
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
                  <p className="text-sm text-gray-600">Open Jobs</p>
                  <p className="text-2xl font-bold text-gray-900">{openJobs.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="show-jobs"
                  checked={showJobs}
                  onCheckedChange={setShowJobs}
                />
                <Label htmlFor="show-jobs" className="text-sm">Show on map</Label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Map */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#FFB703]" />
            Live Fleet Map
          </CardTitle>
        </CardHeader>
        <CardContent>
          <MapView
            drivers={showDrivers ? drivers : []}
            jobs={showJobs ? jobs : []}
            showDrivers={showDrivers}
            showJobs={showJobs}
            height="600px"
          />
        </CardContent>
      </Card>

      {/* Legend */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="text-lg">Map Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-semibold text-sm mb-3">Markers</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">
                    👤
                  </div>
                  <span>Driver Location</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">
                    📍
                  </div>
                  <span>Job Origin</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">
                    🎯
                  </div>
                  <span>Job Destination</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3">Route Status</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-8 h-0.5 bg-[#FFB703]" />
                  <span>Open Job</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-8 h-0.5 bg-green-600" />
                  <span>Filled Job</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-8 h-0.5 bg-gray-400" style={{ borderTop: "2px dashed" }} />
                  <span>Completed</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3">Interactions</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p>• Click markers for details</p>
                <p>• Scroll to zoom</p>
                <p>• Drag to pan</p>
                <p>• Routes show 50mi radius</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}