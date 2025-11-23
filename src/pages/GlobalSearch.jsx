
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
// Removed: import { useQuery } from "@tanstack/react-query"; as it's no longer used
import { motion } from "framer-motion";
import { Search, Briefcase, Users, MapPin, FileText, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import UserAvatar from "../components/UserAvatar";
import LoadingSkeleton from "../components/LoadingSkeleton"; // New import

export default function GlobalSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all"); // New state
  const [isSearching, setIsSearching] = useState(false); // New state
  const [results, setResults] = useState({ // New state
    jobs: [],
    drivers: [],
    applications: [],
    fleets: [],
  });

  // Removed: debouncedQuery state and its useEffect
  // Removed: all useQuery hooks

  const searchAll = async (query) => {
    // Only search if query has at least 2 characters
    if (!query || query.length < 2) {
      setResults({ jobs: [], drivers: [], applications: [], fleets: [] });
      setIsSearching(false); // Ensure loading state is false if query is too short
      return;
    }

    setIsSearching(true);
    try {
      const [jobs, drivers, applications, fleets] = await Promise.all([
        base44.entities.Job.list(),
        base44.entities.Driver.list(),
        base44.entities.Application.list(),
        base44.entities.Fleet.list(),
      ]);

      const lowerQuery = query.toLowerCase();

      setResults({
        jobs: jobs.filter(j =>
          j.title?.toLowerCase().includes(lowerQuery) ||
          j.description?.toLowerCase().includes(lowerQuery) ||
          j.origin_city?.toLowerCase().includes(lowerQuery) ||
          j.destination_city?.toLowerCase().includes(lowerQuery)
        ),
        drivers: drivers.filter(d =>
          d.full_name?.toLowerCase().includes(lowerQuery) ||
          d.email?.toLowerCase().includes(lowerQuery) ||
          d.cdl_number?.toLowerCase().includes(lowerQuery) ||
          d.home_city?.toLowerCase().includes(lowerQuery) // Kept original city search for drivers
        ),
        applications: applications.filter(a =>
          String(a.id)?.toLowerCase().includes(lowerQuery) ||
          String(a.driver_id)?.toLowerCase().includes(lowerQuery) ||
          String(a.job_id)?.toLowerCase().includes(lowerQuery) ||
          a.status?.toLowerCase().includes(lowerQuery)
        ),
        fleets: fleets.filter(f =>
          f.company_name?.toLowerCase().includes(lowerQuery) ||
          f.dot_number?.toLowerCase().includes(lowerQuery) ||
          f.mc_number?.toLowerCase().includes(lowerQuery) ||
          f.contact_email?.toLowerCase().includes(lowerQuery) // Kept original email search for fleets
        ),
      });
    } catch (error) {
      console.error("Search error:", error);
      // Removed toast.error to avoid dependency issues if toast is not imported
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const delaySearch = setTimeout(() => {
      searchAll(searchQuery);
    }, 300);

    return () => clearTimeout(delaySearch);
  }, [searchQuery]);

  // Removed: filteredDrivers, filteredJobs, filteredFleets (from useQuery-derived state)

  const totalResults =
    results.jobs.length +
    results.drivers.length +
    results.applications.length +
    results.fleets.length;

  // Removed: isLoading derived from useQuery hooks

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          <Search className="w-8 h-8 inline text-[#FFB703] mr-2" />
          Global Search
        </h1>
        <p className="text-gray-600">Search across all drivers, jobs, and fleets</p>
      </motion.div>

      <Card className="shadow-lg border-none">
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
            <Input
              placeholder="Search for drivers, jobs, fleets, applications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-14 h-14 text-lg"
              autoFocus
            />
            {isSearching && ( // Changed from isLoading
              <Loader2 className="absolute right-4 top-1/2 transform -translate-y-1/2 text-[#FFB703] w-5 h-5 animate-spin" />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Conditional rendering for search results area */}
      {isSearching && searchQuery.length >= 2 ? (
        <LoadingSkeleton type="list" items={5} /> // Show global skeleton when actively searching
      ) : searchQuery.length < 2 ? (
        <Card className="shadow-lg border-none">
          <CardContent className="p-12 text-center">
            <Search className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Start Searching</h3>
            <p className="text-gray-600">Enter keywords to search across drivers, jobs, fleets, and applications</p>
          </CardContent>
        </Card>
      ) : totalResults === 0 ? (
        <Card className="shadow-lg border-none">
          <CardContent className="p-12 text-center">
            <Search className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No results found</h3>
            <p className="text-gray-600">Try different keywords or check your spelling</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="shadow-lg border-none">
            <CardContent className="p-6">
              <p className="text-sm text-gray-600">
                Found <span className="font-bold text-[#FFB703]">{totalResults}</span> results for "{searchQuery}"
              </p>
            </CardContent>
          </Card>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList>
              <TabsTrigger value="all">
                All Results ({totalResults})
              </TabsTrigger>
              <TabsTrigger value="drivers">
                Drivers ({results.drivers.length})
              </TabsTrigger>
              <TabsTrigger value="jobs">
                Jobs ({results.jobs.length})
              </TabsTrigger>
              <TabsTrigger value="fleets">
                Fleets ({results.fleets.length})
              </TabsTrigger>
              <TabsTrigger value="applications"> {/* New Tab Trigger */}
                Applications ({results.applications.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4">
              {isSearching ? ( // Skeleton specific to this tab if still searching
                <LoadingSkeleton type="list" items={5} />
              ) : (
                <>
                  {results.drivers.length > 0 && ( // Changed from filteredDrivers
                    <Card className="shadow-lg border-none">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="w-5 h-5 text-[#FFB703]" />
                          Drivers ({results.drivers.length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {results.drivers.slice(0, 5).map((driver) => ( // Changed from filteredDrivers
                            <div key={driver.id} className="flex items-center justify-between p-3 rounded-lg border hover:border-[#FFB703] transition-colors">
                              <div className="flex items-center gap-3">
                                <UserAvatar user={driver} size="md" />
                                <div>
                                  <p className="font-semibold">{driver.full_name}</p>
                                  <p className="text-sm text-gray-600">
                                    {driver.home_city}, {driver.home_state} • CDL {driver.cdl_class}
                                  </p>
                                </div>
                              </div>
                              <Badge className="bg-green-100 text-green-800">
                                Score: {driver.trust_score || 75}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {results.jobs.length > 0 && ( // Changed from filteredJobs
                    <Card className="shadow-lg border-none">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Briefcase className="w-5 h-5 text-[#FFB703]" />
                          Jobs ({results.jobs.length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {results.jobs.slice(0, 5).map((job) => ( // Changed from filteredJobs
                            <Link key={job.id} to={createPageUrl("JobDetails") + `?id=${job.id}`}>
                              <div className="p-3 rounded-lg border hover:border-[#FFB703] transition-colors cursor-pointer">
                                <div className="flex justify-between items-start mb-2">
                                  <h3 className="font-semibold">{job.title}</h3>
                                  <Badge className="bg-blue-100 text-blue-800">
                                    {job.job_type?.toUpperCase()}
                                  </Badge>
                                </div>
                                <p className="text-sm text-gray-600 flex items-center gap-1">
                                  <MapPin className="w-4 h-4" />
                                  {job.origin_city}, {job.origin_state} → {job.destination_city}, {job.destination_state}
                                </p>
                                <p className="text-sm font-semibold text-green-600 mt-1">
                                  ${job.pay_rate} {job.pay_type?.replace("_", " ")}
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {results.fleets.length > 0 && ( // Changed from filteredFleets
                    <Card className="shadow-lg border-none">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Briefcase className="w-5 h-5 text-[#FFB703]" />
                          Fleets ({results.fleets.length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {results.fleets.slice(0, 5).map((fleet) => ( // Changed from filteredFleets
                            <div key={fleet.id} className="p-3 rounded-lg border hover:border-[#FFB703] transition-colors">
                              <h3 className="font-semibold">{fleet.company_name}</h3>
                              <p className="text-sm text-gray-600">
                                {fleet.headquarters_city}, {fleet.headquarters_state}
                              </p>
                              <p className="text-sm text-gray-600">
                                Fleet Size: {fleet.fleet_size} vehicles
                              </p>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {results.applications.length > 0 && ( // New Applications section in All tab
                    <Card className="shadow-lg border-none">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <FileText className="w-5 h-5 text-[#FFB703]" />
                          Applications ({results.applications.length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {results.applications.slice(0, 5).map((application) => (
                            <Link key={application.id} to={createPageUrl("ApplicationDetails") + `?id=${application.id}`}>
                              <div className="p-3 rounded-lg border hover:border-[#FFB703] transition-colors cursor-pointer">
                                <h3 className="font-semibold">Application #{application.id}</h3>
                                <p className="text-sm text-gray-600">Job ID: {application.job_id} | Driver ID: {application.driver_id}</p>
                                <Badge className="mt-1">{application.status}</Badge>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </TabsContent>

            <TabsContent value="drivers">
              {isSearching ? (
                <LoadingSkeleton type="list" items={5} />
              ) : (
                <Card className="shadow-lg border-none">
                  <CardContent className="p-6">
                    {results.drivers.length > 0 ? ( // Changed from filteredDrivers
                      <div className="space-y-3">
                        {results.drivers.map((driver) => ( // Changed from filteredDrivers
                          <div key={driver.id} className="flex items-center justify-between p-4 rounded-lg border hover:border-[#FFB703] transition-colors">
                            <div className="flex items-center gap-3">
                              <UserAvatar user={driver} size="lg" />
                              <div>
                                <p className="font-semibold text-lg">{driver.full_name}</p>
                                <p className="text-sm text-gray-600">{driver.email}</p>
                                <div className="flex gap-2 mt-2">
                                  <Badge variant="outline">CDL {driver.cdl_class}</Badge>
                                  <Badge variant="outline">{driver.years_experience} yrs</Badge>
                                </div>
                              </div>
                            </div>
                            <Badge className="bg-green-100 text-green-800">
                              Score: {driver.trust_score || 75}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center py-8 text-gray-500">No drivers found</p>
                    )}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="jobs">
              {isSearching ? (
                <LoadingSkeleton type="list" items={5} />
              ) : (
                <Card className="shadow-lg border-none">
                  <CardContent className="p-6">
                    {results.jobs.length > 0 ? ( // Changed from filteredJobs
                      <div className="space-y-3">
                        {results.jobs.map((job) => ( // Changed from filteredJobs
                          <Link key={job.id} to={createPageUrl("JobDetails") + `?id=${job.id}`}>
                            <div className="p-4 rounded-lg border hover:border-[#FFB703] transition-colors cursor-pointer">
                              <div className="flex justify-between items-start mb-3">
                                <h3 className="font-semibold text-lg">{job.title}</h3>
                                <Badge className="bg-blue-100 text-blue-800">
                                  {job.job_type?.toUpperCase()}
                                </Badge>
                              </div>
                              <p className="text-gray-600 mb-2">{job.description}</p>
                              <div className="flex items-center gap-4 text-sm">
                                <span className="flex items-center gap-1 text-gray-600">
                                  <MapPin className="w-4 h-4" />
                                  {job.origin_city} → {job.destination_city}
                                </span>
                                <span className="font-semibold text-green-600">
                                  ${job.pay_rate} {job.pay_type?.replace("_", " ")}
                                </span>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center py-8 text-gray-500">No jobs found</p>
                    )}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="fleets">
              {isSearching ? (
                <LoadingSkeleton type="list" items={5} />
              ) : (
                <Card className="shadow-lg border-none">
                  <CardContent className="p-6">
                    {results.fleets.length > 0 ? ( // Changed from filteredFleets
                      <div className="space-y-3">
                        {results.fleets.map((fleet) => ( // Changed from filteredFleets
                          <div key={fleet.id} className="p-4 rounded-lg border hover:border-[#FFB703] transition-colors">
                            <h3 className="font-semibold text-lg mb-2">{fleet.company_name}</h3>
                            <div className="grid md:grid-cols-2 gap-2 text-sm text-gray-600">
                              <p>Location: {fleet.headquarters_city}, {fleet.headquarters_state}</p>
                              <p>Fleet Size: {fleet.fleet_size} vehicles</p>
                              <p>DOT: {fleet.dot_number}</p>
                              <p>MC: {fleet.mc_number}</p>
                            </div>
                            <Badge className="mt-2 bg-green-100 text-green-800">{fleet.status}</Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center py-8 text-gray-500">No fleets found</p>
                    )}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* New Applications TabContent */}
            <TabsContent value="applications">
              {isSearching ? (
                <LoadingSkeleton type="list" items={5} />
              ) : (
                <Card className="shadow-lg border-none">
                  <CardContent className="p-6">
                    {results.applications.length > 0 ? (
                      <div className="space-y-3">
                        {results.applications.map((application) => (
                          <Link key={application.id} to={createPageUrl("ApplicationDetails") + `?id=${application.id}`}>
                            <div className="p-4 rounded-lg border hover:border-[#FFB703] transition-colors cursor-pointer">
                              <h3 className="font-semibold text-lg mb-2">Application #{application.id}</h3>
                              <div className="grid md:grid-cols-2 gap-2 text-sm text-gray-600">
                                <p>Job ID: {application.job_id}</p>
                                <p>Driver ID: {application.driver_id}</p>
                                <p>Status: <Badge className="bg-gray-100 text-gray-800">{application.status}</Badge></p>
                                <p>Applied On: {application.applied_on ? new Date(application.applied_on).toLocaleDateString() : 'N/A'}</p>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center py-8 text-gray-500">No applications found</p>
                    )}
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
