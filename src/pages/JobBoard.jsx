
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  DollarSign,
  Truck,
  Filter,
  Clock,
  TrendingUp,
  Star,
  Sparkles
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import LoadingSkeleton from "../components/LoadingSkeleton";

export default function JobBoard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [jobTypeFilter, setJobTypeFilter] = useState("all");
  const [loadTypeFilter, setLoadTypeFilter] = useState("all");
  const [originState, setOriginState] = useState("all");
  const [payRangeMin, setPayRangeMin] = useState("");
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      const drivers = await base44.entities.Driver.filter({ user_id: currentUser.id });
      if (drivers.length > 0) {
        setDriverProfile(drivers[0]);
      }
    } catch (error) {
      console.error("Failed to load user or driver profile:", error);
      // Handle error, e.g., redirect to login or show a message
    }
  };

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["jobs"],
    queryFn: () => base44.entities.Job.filter({ status: "open" }),
  });

  const filteredJobs = jobs.filter(job => {
    const matchesSearch =
      job.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.origin_city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.destination_city?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesJobType = jobTypeFilter === "all" || job.job_type === jobTypeFilter;
    const matchesLoadType = loadTypeFilter === "all" || job.load_type === loadTypeFilter;
    const matchesOriginState = originState === "all" || job.origin_state === originState;
    const matchesPayRange = !payRangeMin || job.pay_rate >= parseFloat(payRangeMin);

    return matchesSearch && matchesJobType && matchesLoadType && matchesOriginState && matchesPayRange;
  });

  // Get unique states from jobs
  const availableStates = [...new Set(jobs.map(j => j.origin_state).filter(Boolean))].sort();

  const getJobTypeColor = (type) => {
    const colors = {
      local: "bg-blue-100 text-blue-800",
      regional: "bg-green-100 text-green-800",
      otr: "bg-purple-100 text-purple-800",
      dedicated: "bg-orange-100 text-orange-800"
    };
    return colors[type] || "bg-gray-100 text-gray-800";
  };

  const getLoadTypeIcon = (type) => {
    return <Truck className="w-4 h-4" />;
  };

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Job Board</h1>
          <p className="text-gray-600">Find your next opportunity</p>
        </div>
        {driverProfile && (
          <Link to={createPageUrl("AIRecommendations")}>
            <Button className="bg-purple-600 hover:bg-purple-700 text-white">
              <Sparkles className="w-4 h-4 mr-2" />
              AI Job Matches
            </Button>
          </Link>
        )}
      </motion.div>

      {/* Enhanced Search & Filters */}
      <Card className="shadow-lg border-none">
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Main Search Row */}
            <div className="grid md:grid-cols-4 gap-4">
              <div className="md:col-span-2 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="Search jobs, locations, companies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={jobTypeFilter} onValueChange={setJobTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Job Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="local">Local</SelectItem>
                  <SelectItem value="regional">Regional</SelectItem>
                  <SelectItem value="otr">OTR</SelectItem>
                  <SelectItem value="dedicated">Dedicated</SelectItem>
                </SelectContent>
              </Select>
              <Select value={loadTypeFilter} onValueChange={setLoadTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Load Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Loads</SelectItem>
                  <SelectItem value="dry_van">Dry Van</SelectItem>
                  <SelectItem value="refrigerated">Refrigerated</SelectItem>
                  <SelectItem value="flatbed">Flatbed</SelectItem>
                  <SelectItem value="tanker">Tanker</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Advanced Filters Row */}
            <div className="grid md:grid-cols-4 gap-4">
              <Select value={originState} onValueChange={setOriginState}>
                <SelectTrigger>
                  <SelectValue placeholder="Origin State" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  {availableStates.map(state => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="number"
                placeholder="Min Pay Rate"
                value={payRangeMin}
                onChange={(e) => setPayRangeMin(e.target.value)}
                className="w-full"
              />
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setJobTypeFilter("all");
                  setLoadTypeFilter("all");
                  setOriginState("all");
                  setPayRangeMin("");
                }}
              >
                Clear Filters
              </Button>
            </div>

            {/* Active Filters Display */}
            {(searchQuery || jobTypeFilter !== "all" || loadTypeFilter !== "all" || originState !== "all" || payRangeMin) && (
              <div className="flex flex-wrap gap-2 pt-2 border-t mt-4">
                <span className="text-sm text-gray-600">Active filters:</span>
                {searchQuery && (
                  <Badge variant="secondary" className="pl-2 pr-2 py-1">
                    Search: "{searchQuery}"
                  </Badge>
                )}
                {jobTypeFilter !== "all" && (
                  <Badge variant="secondary" className="pl-2 pr-2 py-1">
                    Type: {jobTypeFilter}
                  </Badge>
                )}
                {loadTypeFilter !== "all" && (
                  <Badge variant="secondary" className="pl-2 pr-2 py-1">
                    Load: {loadTypeFilter.replace("_", " ")}
                  </Badge>
                )}
                {originState !== "all" && (
                  <Badge variant="secondary" className="pl-2 pr-2 py-1">
                    State: {originState}
                  </Badge>
                )}
                {payRangeMin && (
                  <Badge variant="secondary" className="pl-2 pr-2 py-1">
                    Min Pay: ${payRangeMin}
                  </Badge>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="flex justify-between items-center">
        <p className="text-gray-600">
          <span className="font-semibold text-gray-900">{filteredJobs.length}</span> jobs found
        </p>
        <Button variant="outline" size="sm">
          <Filter className="w-4 h-4 mr-2" />
          More Filters
        </Button>
      </div>

      {/* Job Listings */}
      <div className="grid gap-4">
        {isLoading ? (
          <LoadingSkeleton type="job" count={3} />
        ) : filteredJobs.length > 0 ? (
          filteredJobs.map((job, index) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="hover:shadow-xl transition-all duration-300 border-none shadow-lg group">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-12 h-12 bg-[#FFB703] bg-opacity-20 rounded-xl flex items-center justify-center">
                          <Truck className="w-6 h-6 text-[#FFB703]" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-[#FFB703] transition-colors">
                            {job.title}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            Fleet ID: {job.fleet_id.substring(0, 8)}
                          </p>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-3 mb-4">
                        <div className="flex items-center gap-2 text-gray-700">
                          <MapPin className="w-4 h-4 text-[#FFB703]" />
                          <span className="text-sm">
                            {job.origin_city}, {job.origin_state} → {job.destination_city}, {job.destination_state}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-700">
                          <DollarSign className="w-4 h-4 text-green-600" />
                          <span className="text-sm font-semibold">
                            ${job.pay_rate} {job.pay_type.replace("_", " ")}
                          </span>
                        </div>
                        {job.miles && (
                          <div className="flex items-center gap-2 text-gray-700">
                            <TrendingUp className="w-4 h-4 text-blue-600" />
                            <span className="text-sm">{job.miles} miles</span>
                          </div>
                        )}
                        {job.duration_days && (
                          <div className="flex items-center gap-2 text-gray-700">
                            <Clock className="w-4 h-4 text-purple-600" />
                            <span className="text-sm">{job.duration_days} days</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        <Badge className={getJobTypeColor(job.job_type)}>
                          {job.job_type?.toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                          {getLoadTypeIcon(job.load_type)}
                          {job.load_type?.replace("_", " ")}
                        </Badge>
                        {job.requirements?.slice(0, 2).map((req, i) => (
                          <Badge key={i} variant="secondary">
                            {req}
                          </Badge>
                        ))}
                      </div>

                      {job.description && (
                        <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                          {job.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>Posted {new Date(job.posted_date || job.created_date).toLocaleDateString()}</span>
                      {job.benefits && job.benefits.length > 0 && (
                        <span>• {job.benefits.length} benefits</span>
                      )}
                    </div>
                    <Link to={createPageUrl("JobDetails") + `?id=${job.id}`}>
                      <Button className="bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        ) : (
          <Card className="shadow-lg">
            <CardContent className="p-12 text-center">
              <Truck className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No jobs found</h3>
              <p className="text-gray-600">Try adjusting your filters or search terms</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
