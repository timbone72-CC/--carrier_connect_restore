
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Users, Search, Star, MapPin, Award, Zap, Sparkles } from "lucide-react";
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
import UserAvatar from "../components/UserAvatar";
import TrustScoreGauge from "../components/TrustScoreGauge";
import { toast } from "sonner";
import LoadingSkeleton from "../components/LoadingSkeleton";

export default function DriverDiscovery() {
  const [searchQuery, setSearchQuery] = useState("");
  const [cdlFilter, setCdlFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("available");
  const [stateFilter, setStateFilter] = useState("all");

  const { data: drivers = [], isLoading } = useQuery({
    queryKey: ["drivers"],
    queryFn: () => base44.entities.Driver.filter({ status: "available" }),
  });

  const filteredDrivers = drivers.filter(driver => {
    const matchesSearch =
      driver.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      driver.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      driver.home_city?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCDL = cdlFilter === "all" || driver.cdl_class === cdlFilter;
    const matchesStatus = statusFilter === "all" || driver.status === statusFilter;
    const matchesState = stateFilter === "all" || driver.home_state === stateFilter;

    return matchesSearch && matchesCDL && matchesStatus && matchesState;
  });

  const availableStates = [...new Set(drivers.map(d => d.home_state).filter(Boolean))].sort();

  const handleContact = (driver) => {
    toast.success(`Contact request sent to ${driver.full_name}`);
  };

  const DriverCard = ({ driver }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="hover:shadow-xl transition-all border-none shadow-lg">
        <CardContent className="p-6">
          <div className="flex gap-4 mb-4">
            <UserAvatar user={driver} size="xl" />
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-1">{driver.full_name}</h3>
              <p className="text-sm text-gray-600 mb-2">
                <MapPin className="w-3 h-3 inline mr-1" />
                {driver.home_city}, {driver.home_state}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-blue-100 text-blue-800">
                  CDL {driver.cdl_class}
                </Badge>
                <Badge variant="outline">
                  {driver.years_experience || 0} years exp
                </Badge>
                {driver.endorsements?.map((end, i) => (
                  <Badge key={i} variant="outline" className="text-xs">
                    {end}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="text-center">
              <TrustScoreGauge score={driver.trust_score || 75} size={80} />
            </div>
          </div>

          {driver.bio && (
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{driver.bio}</p>
          )}

          <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-xs text-gray-500">CDL Expiry</p>
              <p className="text-sm font-semibold">
                {driver.cdl_expiry ? new Date(driver.cdl_expiry).toLocaleDateString() : "N/A"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Medical Card</p>
              <p className="text-sm font-semibold">
                {driver.medical_card_expiry ? new Date(driver.medical_card_expiry).toLocaleDateString() : "N/A"}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={() => handleContact(driver)}
              className="flex-1 bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]"
            >
              Contact Driver
            </Button>
            <Button variant="outline" className="flex-1">
              View Full Profile
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Driver Discovery</h1>
          <p className="text-gray-600">Find qualified drivers for your fleet</p>
        </div>
        <Button className="bg-purple-600 hover:bg-purple-700 text-white">
          <Sparkles className="w-4 h-4 mr-2" />
          AI Ranking
        </Button>
      </motion.div>

      {/* Search & Filters */}
      <Card className="shadow-lg border-none">
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search by name, location, or credentials..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="grid md:grid-cols-4 gap-4">
              <Select value={cdlFilter} onValueChange={setCdlFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="CDL Class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
                  <SelectItem value="A">Class A</SelectItem>
                  <SelectItem value="B">Class B</SelectItem>
                  <SelectItem value="C">Class C</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="employed">Employed</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <Select value={stateFilter} onValueChange={setStateFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Home State" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  {availableStates.map(state => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => {
                setSearchQuery("");
                setCdlFilter("all");
                setStatusFilter("available");
                setStateFilter("all");
              }}>
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{filteredDrivers.length}</p>
              <p className="text-xs text-gray-600">Matching Drivers</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {filteredDrivers.filter(d => d.status === "available").length}
              </p>
              <p className="text-xs text-gray-600">Available Now</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">
                {filteredDrivers.filter(d => (d.trust_score || 75) >= 80).length}
              </p>
              <p className="text-xs text-gray-600">High Trust Score</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">
                {filteredDrivers.filter(d => d.cdl_class === "A").length}
              </p>
              <p className="text-xs text-gray-600">Class A CDL</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">
            {filteredDrivers.length} Driver{filteredDrivers.length !== 1 ? "s" : ""} Found
          </h2>
        </div>

        {/* Drivers Grid */}
        <div className="grid gap-4">
          {isLoading ? (
            <LoadingSkeleton type="job" count={3} />
          ) : filteredDrivers.length > 0 ? (
            filteredDrivers.map((driver, index) => (
              <DriverCard key={driver.id} driver={driver} index={index} />
            ))
          ) : (
            <Card className="shadow-lg">
              <CardContent className="p-12 text-center">
                <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No drivers found</h3>
                <p className="text-gray-600">Try adjusting your filters</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
