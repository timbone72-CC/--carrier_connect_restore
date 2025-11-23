import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Clock, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ActivityTimeline from "../components/ActivityTimeline";
import FilterDrawer from "../components/FilterDrawer";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function ActivityFeed() {
  const [user, setUser] = useState(null);
  const [activities, setActivities] = useState([]);
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
    
    // Generate sample activities from real data
    const generatedActivities = await generateActivities();
    setActivities(generatedActivities);
  };

  const generateActivities = async () => {
    const activities = [];
    
    // Get recent jobs
    const jobs = await base44.entities.Job.list("-created_date", 5);
    jobs.forEach(job => {
      activities.push({
        id: `job-${job.id}`,
        type: "job_posted",
        title: "New Job Posted",
        description: `${job.title} - ${job.origin_city} to ${job.destination_city}`,
        timestamp: job.created_date,
        metadata: {
          tags: [job.job_type, job.load_type],
        }
      });
    });

    // Get recent applications
    const applications = await base44.entities.Application.list("-created_date", 5);
    applications.forEach(app => {
      activities.push({
        id: `app-${app.id}`,
        type: "application_received",
        title: "Application Received",
        description: `New application for job`,
        timestamp: app.created_date,
        metadata: {
          tags: [app.status],
        }
      });
    });

    // Get recent drivers
    const drivers = await base44.entities.Driver.list("-created_date", 5);
    drivers.forEach(driver => {
      activities.push({
        id: `driver-${driver.id}`,
        type: "driver_joined",
        title: "Driver Joined",
        description: `${driver.full_name} joined the platform`,
        timestamp: driver.created_date,
        metadata: {
          tags: [driver.cdl_class ? `CDL ${driver.cdl_class}` : null].filter(Boolean),
          user: driver.full_name,
        }
      });
    });

    // Sort by timestamp
    return activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  };

  const filteredActivities = filterType === "all" 
    ? activities 
    : activities.filter(a => a.type === filterType);

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Activity Feed</h1>
          <p className="text-gray-600">Stay updated with recent platform activity</p>
        </div>
        <FilterDrawer
          title="Activity Filters"
          description="Filter activities by type"
          onApply={() => {}}
          onReset={() => setFilterType("all")}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Show All Activities</Label>
              <Switch 
                checked={filterType === "all"}
                onCheckedChange={(checked) => setFilterType(checked ? "all" : "job_posted")}
              />
            </div>
          </div>
        </FilterDrawer>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{activities.length}</p>
              <p className="text-xs text-gray-600">Total Events</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {activities.filter(a => a.type === "job_posted").length}
              </p>
              <p className="text-xs text-gray-600">Jobs Posted</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {activities.filter(a => a.type === "application_received").length}
              </p>
              <p className="text-xs text-gray-600">Applications</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Timeline */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#FFB703]" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="space-y-4">
            <TabsList>
              <TabsTrigger value="all" onClick={() => setFilterType("all")}>
                All
              </TabsTrigger>
              <TabsTrigger value="jobs" onClick={() => setFilterType("job_posted")}>
                Jobs
              </TabsTrigger>
              <TabsTrigger value="applications" onClick={() => setFilterType("application_received")}>
                Applications
              </TabsTrigger>
              <TabsTrigger value="drivers" onClick={() => setFilterType("driver_joined")}>
                Drivers
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all">
              <ActivityTimeline activities={filteredActivities} maxItems={20} />
            </TabsContent>

            <TabsContent value="jobs">
              <ActivityTimeline 
                activities={activities.filter(a => a.type === "job_posted")} 
                maxItems={20} 
              />
            </TabsContent>

            <TabsContent value="applications">
              <ActivityTimeline 
                activities={activities.filter(a => a.type === "application_received")} 
                maxItems={20} 
              />
            </TabsContent>

            <TabsContent value="drivers">
              <ActivityTimeline 
                activities={activities.filter(a => a.type === "driver_joined")} 
                maxItems={20} 
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}