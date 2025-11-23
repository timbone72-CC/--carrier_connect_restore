import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
  FileText,
  Upload,
  Save,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import TrustScoreGauge from "../components/TrustScoreGauge";
import { toast } from "sonner";

export default function DriverProfile() {
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
    
    const drivers = await base44.entities.Driver.filter({ user_id: currentUser.id });
    if (drivers.length > 0) {
      setDriverProfile(drivers[0]);
      setFormData(drivers[0]);
    } else {
      // Create initial driver profile
      setFormData({
        user_id: currentUser.id,
        full_name: currentUser.full_name,
        email: currentUser.email,
        status: "available"
      });
      setEditing(true);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (driverProfile?.id) {
        return base44.entities.Driver.update(driverProfile.id, data);
      } else {
        return base44.entities.Driver.create(data);
      }
    },
    onSuccess: () => {
      toast.success("Profile updated successfully!");
      loadUserData();
      setEditing(false);
      queryClient.invalidateQueries(["driver-profile"]);
    },
  });

  const handleSave = () => {
    saveMutation.mutate(formData);
  };

  const endorsements = ["Hazmat", "Tanker", "Doubles/Triples", "Passenger"];
  
  const toggleEndorsement = (end) => {
    const current = formData.endorsements || [];
    if (current.includes(end)) {
      setFormData({ ...formData, endorsements: current.filter(e => e !== end) });
    } else {
      setFormData({ ...formData, endorsements: [...current, end] });
    }
  };

  const complianceStatus = [
    {
      label: "CDL License",
      value: formData.cdl_number,
      expiry: formData.cdl_expiry,
      icon: FileText
    },
    {
      label: "Medical Card",
      value: formData.medical_card_expiry ? "Valid" : "Not Set",
      expiry: formData.medical_card_expiry,
      icon: CheckCircle2
    }
  ];

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Driver Profile</h1>
          <p className="text-gray-600">Manage your professional information</p>
        </div>
        {!editing ? (
          <Button onClick={() => setEditing(true)} className="bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]">
            Edit Profile
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => { setEditing(false); setFormData(driverProfile || {}); }}>
              Cancel
            </Button>
            <Button onClick={handleSave} className="bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]">
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
          </div>
        )}
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Trust Score & Status */}
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="text-center">Trust Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-4">
              <TrustScoreGauge score={driverProfile?.trust_score || 75} size={150} />
              <Badge className="bg-green-100 text-green-800 px-4 py-2">
                {driverProfile?.status?.toUpperCase() || "AVAILABLE"}
              </Badge>
              <p className="text-xs text-gray-500 text-center">
                Trust score is calculated based on reviews, experience, and compliance
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Personal Info */}
        <Card className="lg:col-span-2 shadow-lg border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-[#FFB703]" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="full_name">Full Name</Label>
                <Input
                  id="full_name"
                  value={formData.full_name || ""}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  disabled={!editing}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={!editing}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone || ""}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  disabled={!editing}
                  className="mt-1"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
              <div>
                <Label htmlFor="years_experience">Years of Experience</Label>
                <Input
                  id="years_experience"
                  type="number"
                  value={formData.years_experience || ""}
                  onChange={(e) => setFormData({ ...formData, years_experience: parseFloat(e.target.value) })}
                  disabled={!editing}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="home_city">Home City</Label>
                <Input
                  id="home_city"
                  value={formData.home_city || ""}
                  onChange={(e) => setFormData({ ...formData, home_city: e.target.value })}
                  disabled={!editing}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="home_state">Home State</Label>
                <Input
                  id="home_state"
                  value={formData.home_state || ""}
                  onChange={(e) => setFormData({ ...formData, home_state: e.target.value })}
                  disabled={!editing}
                  className="mt-1"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={formData.bio || ""}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  disabled={!editing}
                  className="mt-1"
                  rows={3}
                  placeholder="Tell us about your driving experience..."
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* CDL & Compliance */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#FFB703]" />
            CDL & Compliance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div>
              <Label htmlFor="cdl_number">CDL Number</Label>
              <Input
                id="cdl_number"
                value={formData.cdl_number || ""}
                onChange={(e) => setFormData({ ...formData, cdl_number: e.target.value })}
                disabled={!editing}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="cdl_class">CDL Class</Label>
              <Select
                value={formData.cdl_class || ""}
                onValueChange={(value) => setFormData({ ...formData, cdl_class: value })}
                disabled={!editing}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Class A</SelectItem>
                  <SelectItem value="B">Class B</SelectItem>
                  <SelectItem value="C">Class C</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="cdl_expiry">CDL Expiry Date</Label>
              <Input
                id="cdl_expiry"
                type="date"
                value={formData.cdl_expiry || ""}
                onChange={(e) => setFormData({ ...formData, cdl_expiry: e.target.value })}
                disabled={!editing}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="medical_card_expiry">Medical Card Expiry</Label>
              <Input
                id="medical_card_expiry"
                type="date"
                value={formData.medical_card_expiry || ""}
                onChange={(e) => setFormData({ ...formData, medical_card_expiry: e.target.value })}
                disabled={!editing}
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Endorsements</Label>
            <div className="flex flex-wrap gap-2">
              {endorsements.map((end) => (
                <Badge
                  key={end}
                  variant={formData.endorsements?.includes(end) ? "default" : "outline"}
                  className={`cursor-pointer ${
                    formData.endorsements?.includes(end)
                      ? "bg-[#FFB703] text-[#0D1B2A]"
                      : ""
                  } ${!editing && "cursor-not-allowed"}`}
                  onClick={() => editing && toggleEndorsement(end)}
                >
                  {end}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Compliance Status */}
      <div className="grid md:grid-cols-2 gap-6">
        {complianceStatus.map((item) => {
          const isExpired = item.expiry && new Date(item.expiry) < new Date();
          const isExpiringSoon = item.expiry && new Date(item.expiry) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
          
          return (
            <Card key={item.label} className={`shadow-lg border-none ${isExpired ? "border-l-4 border-red-500" : isExpiringSoon ? "border-l-4 border-yellow-500" : ""}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-lg ${isExpired ? "bg-red-100" : isExpiringSoon ? "bg-yellow-100" : "bg-green-100"}`}>
                      <item.icon className={`w-6 h-6 ${isExpired ? "text-red-600" : isExpiringSoon ? "text-yellow-600" : "text-green-600"}`} />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{item.label}</p>
                      <p className="text-sm text-gray-600">{item.value}</p>
                      {item.expiry && (
                        <p className="text-xs text-gray-500 mt-1">
                          Expires: {new Date(item.expiry).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                  {isExpired ? (
                    <AlertCircle className="w-6 h-6 text-red-500" />
                  ) : isExpiringSoon ? (
                    <AlertCircle className="w-6 h-6 text-yellow-500" />
                  ) : (
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}