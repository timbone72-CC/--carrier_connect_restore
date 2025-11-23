
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Shield,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  Calendar,
  Download
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UserAvatar from "../components/UserAvatar";
import ExportMenu from "../components/ExportMenu";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { format, differenceInDays } from "date-fns";

export default function ComplianceDashboard() {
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

  const { data: drivers = [], isLoading } = useQuery({
    queryKey: ["fleet-drivers-compliance", fleet?.id],
    queryFn: () => fleet ? base44.entities.Driver.filter({ fleet_id: fleet.id }) : [],
    enabled: !!fleet,
  });

  // Compliance analysis
  const getComplianceStatus = (driver) => {
    const issues = [];
    const warnings = [];
    
    if (driver.cdl_expiry) {
      const daysUntilExpiry = differenceInDays(new Date(driver.cdl_expiry), new Date());
      if (daysUntilExpiry < 0) {
        issues.push({ type: "CDL Expired", severity: "critical", days: daysUntilExpiry });
      } else if (daysUntilExpiry < 30) {
        warnings.push({ type: "CDL Expiring Soon", severity: "warning", days: daysUntilExpiry });
      }
    }
    
    if (driver.medical_card_expiry) {
      const daysUntilExpiry = differenceInDays(new Date(driver.medical_card_expiry), new Date());
      if (daysUntilExpiry < 0) {
        issues.push({ type: "Medical Card Expired", severity: "critical", days: daysUntilExpiry });
      } else if (daysUntilExpiry < 30) {
        warnings.push({ type: "Medical Card Expiring Soon", severity: "warning", days: daysUntilExpiry });
      }
    }
    
    return { issues, warnings, compliant: issues.length === 0 };
  };

  const driversWithStatus = drivers.map(d => ({
    ...d,
    compliance: getComplianceStatus(d),
  }));

  const criticalDrivers = driversWithStatus.filter(d => d.compliance.issues.length > 0);
  const warningDrivers = driversWithStatus.filter(d => d.compliance.warnings.length > 0 && d.compliance.issues.length === 0);
  const compliantDrivers = driversWithStatus.filter(d => d.compliance.compliant && d.compliance.warnings.length === 0);

  const complianceRate = drivers.length > 0 
    ? Math.round((compliantDrivers.length / drivers.length) * 100)
    : 100;

  const stats = [
    {
      title: "Compliant Drivers",
      value: compliantDrivers.length,
      total: drivers.length,
      icon: CheckCircle2,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Critical Issues",
      value: criticalDrivers.length,
      icon: AlertTriangle,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
    {
      title: "Warnings",
      value: warningDrivers.length,
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    },
    {
      title: "Compliance Rate",
      value: `${complianceRate}%`,
      icon: Shield,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
  ];

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            <Shield className="w-8 h-8 inline text-[#FFB703] mr-2" />
            Compliance Dashboard
          </h1>
          <p className="text-gray-600">Monitor driver compliance and document status</p>
        </div>
        <ExportMenu 
          data={driversWithStatus}
          filename="compliance-report"
          columns={["full_name", "cdl_number", "cdl_expiry", "medical_card_expiry"]}
        />
      </motion.div>

      {/* Stats */}
      {isLoading ? (
        <LoadingSkeleton type="stats" />
      ) : (
        <div className="grid md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="shadow-lg border-none">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                      <stat.icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        {stat.value}
                        {stat.total && <span className="text-sm text-gray-400">/{stat.total}</span>}
                      </p>
                      <p className="text-xs text-gray-600">{stat.title}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Compliance Progress */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#FFB703]" />
            Fleet Compliance Rate
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingSkeleton type="text" lines={3} />
          ) : (
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Overall Compliance</span>
                  <span className="text-2xl font-bold text-[#FFB703]">{complianceRate}%</span>
                </div>
                <Progress value={complianceRate} className="h-3" />
              </div>
              <div className="grid md:grid-cols-3 gap-4 pt-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-3xl font-bold text-green-600">{compliantDrivers.length}</p>
                  <p className="text-sm text-gray-600">Fully Compliant</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <p className="text-3xl font-bold text-yellow-600">{warningDrivers.length}</p>
                  <p className="text-sm text-gray-600">Warnings</p>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <p className="text-3xl font-bold text-red-600">{criticalDrivers.length}</p>
                  <p className="text-sm text-gray-600">Critical Issues</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Driver Status Tables */}
      <Tabs defaultValue="critical" className="space-y-6">
        <TabsList>
          <TabsTrigger value="critical">
            Critical ({criticalDrivers.length})
          </TabsTrigger>
          <TabsTrigger value="warnings">
            Warnings ({warningDrivers.length})
          </TabsTrigger>
          <TabsTrigger value="compliant">
            Compliant ({compliantDrivers.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="critical">
          <Card className="shadow-lg border-none border-l-4 border-red-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5" />
                Critical Compliance Issues
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <LoadingSkeleton type="table" rows={5} columns={5} />
              ) : criticalDrivers.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Driver</TableHead>
                      <TableHead>CDL Status</TableHead>
                      <TableHead>Medical Card</TableHead>
                      <TableHead>Issues</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {criticalDrivers.map((driver) => (
                      <TableRow key={driver.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <UserAvatar user={driver} size="sm" />
                            <div>
                              <p className="font-medium">{driver.full_name}</p>
                              <p className="text-xs text-gray-500">{driver.cdl_number}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {driver.cdl_expiry ? (
                            <div>
                              <p className="text-sm">{format(new Date(driver.cdl_expiry), "MMM d, yyyy")}</p>
                              {differenceInDays(new Date(driver.cdl_expiry), new Date()) < 0 && (
                                <Badge className="mt-1 bg-red-100 text-red-800">Expired</Badge>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400">Not set</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {driver.medical_card_expiry ? (
                            <div>
                              <p className="text-sm">{format(new Date(driver.medical_card_expiry), "MMM d, yyyy")}</p>
                              {differenceInDays(new Date(driver.medical_card_expiry), new Date()) < 0 && (
                                <Badge className="mt-1 bg-red-100 text-red-800">Expired</Badge>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400">Not set</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {driver.compliance.issues.map((issue, i) => (
                              <Badge key={i} className="bg-red-100 text-red-800 block w-fit">
                                {issue.type}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-red-600 text-white cursor-pointer hover:bg-red-700">
                            Contact Driver
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-green-400" />
                  <p>No critical issues</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="warnings">
          <Card className="shadow-lg border-none border-l-4 border-yellow-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-yellow-600">
                <Clock className="w-5 h-5" />
                Expiring Soon
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <LoadingSkeleton type="table" rows={5} columns={4} />
              ) : warningDrivers.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Driver</TableHead>
                      <TableHead>CDL Expiry</TableHead>
                      <TableHead>Medical Card Expiry</TableHead>
                      <TableHead>Days Remaining</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {warningDrivers.map((driver) => (
                      <TableRow key={driver.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <UserAvatar user={driver} size="sm" />
                            <p className="font-medium">{driver.full_name}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {driver.cdl_expiry && (
                            <div>
                              <p className="text-sm">{format(new Date(driver.cdl_expiry), "MMM d, yyyy")}</p>
                              {differenceInDays(new Date(driver.cdl_expiry), new Date()) < 30 && (
                                <Badge className="mt-1 bg-yellow-100 text-yellow-800">
                                  {differenceInDays(new Date(driver.cdl_expiry), new Date())} days
                                </Badge>
                              )}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          {driver.medical_card_expiry && (
                            <div>
                              <p className="text-sm">{format(new Date(driver.medical_card_expiry), "MMM d, yyyy")}</p>
                              {differenceInDays(new Date(driver.medical_card_expiry), new Date()) < 30 && (
                                <Badge className="mt-1 bg-yellow-100 text-yellow-800">
                                  {differenceInDays(new Date(driver.medical_card_expiry), new Date())} days
                                </Badge>
                              )}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {driver.compliance.warnings.map((warning, i) => (
                              <p key={i} className="text-sm text-yellow-600">
                                {warning.type}: {warning.days} days
                              </p>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-green-400" />
                  <p>No warnings</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliant">
          <Card className="shadow-lg border-none border-l-4 border-green-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-600">
                <CheckCircle2 className="w-5 h-5" />
                Fully Compliant Drivers
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <LoadingSkeleton type="table" rows={5} columns={4} />
              ) : compliantDrivers.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Driver</TableHead>
                      <TableHead>CDL Expiry</TableHead>
                      <TableHead>Medical Card Expiry</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {compliantDrivers.map((driver) => (
                      <TableRow key={driver.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <UserAvatar user={driver} size="sm" />
                            <p className="font-medium">{driver.full_name}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {driver.cdl_expiry ? format(new Date(driver.cdl_expiry), "MMM d, yyyy") : "N/A"}
                        </TableCell>
                        <TableCell>
                          {driver.medical_card_expiry ? format(new Date(driver.medical_card_expiry), "MMM d, yyyy") : "N/A"}
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-green-100 text-green-800">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Compliant
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No fully compliant drivers</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
