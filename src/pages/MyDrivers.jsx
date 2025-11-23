import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Users, Search, Star, Mail, Phone, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import UserAvatar from "../components/UserAvatar";
import ExportMenu from "../components/ExportMenu";
import ConfirmDialog from "../components/ConfirmDialog";
import { toast } from "sonner";

export default function MyDrivers() {
  const [user, setUser] = useState(null);
  const [fleet, setFleet] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteDriver, setDeleteDriver] = useState(null);
  const queryClient = useQueryClient();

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

  const { data: drivers = [], isLoading } = useQuery({
    queryKey: ["fleet-drivers", fleet?.id],
    queryFn: () => fleet ? base44.entities.Driver.filter({ fleet_id: fleet.id }) : [],
    enabled: !!fleet,
  });

  const removeMutation = useMutation({
    mutationFn: (driverId) => base44.entities.Driver.update(driverId, { fleet_id: null, status: "available" }),
    onSuccess: () => {
      toast.success("Driver removed from fleet");
      queryClient.invalidateQueries(["fleet-drivers"]);
      setDeleteDriver(null);
    },
  });

  const filteredDrivers = drivers.filter(driver =>
    driver.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    driver.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    driver.cdl_number?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRemove = () => {
    if (deleteDriver) {
      removeMutation.mutate(deleteDriver.id);
    }
  };

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Drivers</h1>
        <p className="text-gray-600">Manage your fleet's drivers</p>
      </motion.div>

      {/* Search & Actions */}
      <Card className="shadow-lg border-none">
        <CardContent className="p-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search by name, email, or CDL number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <ExportMenu 
              data={filteredDrivers}
              filename="my-drivers"
              columns={["full_name", "email", "cdl_number", "trust_score", "years_experience", "status"]}
            />
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{drivers.length}</p>
              <p className="text-xs text-gray-600">Total Drivers</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {drivers.filter(d => d.status === "employed").length}
              </p>
              <p className="text-xs text-gray-600">Active</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">
                {drivers.length > 0 
                  ? Math.round(drivers.reduce((sum, d) => sum + (d.trust_score || 75), 0) / drivers.length)
                  : 0}
              </p>
              <p className="text-xs text-gray-600">Avg Trust Score</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">
                {drivers.length > 0 
                  ? Math.round(drivers.reduce((sum, d) => sum + (d.years_experience || 0), 0) / drivers.length)
                  : 0}
              </p>
              <p className="text-xs text-gray-600">Avg Experience</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Drivers Table */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#FFB703]" />
            Driver Roster ({filteredDrivers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Loading...</p>
          ) : filteredDrivers.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Driver</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>CDL</TableHead>
                  <TableHead>Experience</TableHead>
                  <TableHead>Trust Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDrivers.map((driver) => (
                  <TableRow key={driver.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <UserAvatar user={driver} size="sm" />
                        <div>
                          <p className="font-medium">{driver.full_name}</p>
                          <p className="text-xs text-gray-500">
                            {driver.home_city}, {driver.home_state}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="flex items-center gap-1">
                          <Mail className="w-3 h-3 text-gray-400" />
                          <span className="text-xs">{driver.email}</span>
                        </div>
                        {driver.phone && (
                          <div className="flex items-center gap-1 mt-1">
                            <Phone className="w-3 h-3 text-gray-400" />
                            <span className="text-xs">{driver.phone}</span>
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        Class {driver.cdl_class || "?"}
                      </Badge>
                    </TableCell>
                    <TableCell>{driver.years_experience || 0} years</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="font-semibold">{driver.trust_score || 75}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          driver.status === "employed"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }
                      >
                        {driver.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteDriver(driver)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold">No drivers found</p>
              <p className="text-sm">Start by adding drivers to your fleet</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={!!deleteDriver}
        onOpenChange={(open) => !open && setDeleteDriver(null)}
        onConfirm={handleRemove}
        title="Remove Driver from Fleet?"
        description={`Are you sure you want to remove ${deleteDriver?.full_name} from your fleet? They will be marked as available.`}
        confirmText="Remove"
        variant="destructive"
      />
    </div>
  );
}