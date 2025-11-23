import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  Truck,
  User,
  FileText,
  Award,
  Sparkles
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function DriverOnboarding() {
  const [user, setUser] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    home_city: "",
    home_state: "",
    cdl_number: "",
    cdl_class: "",
    cdl_expiry: "",
    medical_card_expiry: "",
    years_experience: "",
    endorsements: [],
    bio: "",
    preferred_routes: [],
  });
  const navigate = useNavigate();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
    setFormData({
      ...formData,
      full_name: currentUser.full_name || "",
      email: currentUser.email || "",
    });
  };

  const createDriverMutation = useMutation({
    mutationFn: (driverData) => base44.entities.Driver.create(driverData),
    onSuccess: () => {
      toast.success("Welcome to CarrierConnect! Your profile is ready.");
      navigate(createPageUrl("DriverDashboard"));
    },
  });

  const steps = [
    {
      title: "Personal Information",
      icon: User,
      fields: ["full_name", "email", "phone", "home_city", "home_state"],
    },
    {
      title: "CDL Information",
      icon: FileText,
      fields: ["cdl_number", "cdl_class", "cdl_expiry", "medical_card_expiry"],
    },
    {
      title: "Experience & Skills",
      icon: Award,
      fields: ["years_experience", "endorsements", "bio"],
    },
    {
      title: "Review & Complete",
      icon: CheckCircle,
      fields: [],
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    createDriverMutation.mutate({
      ...formData,
      user_id: user.id,
      status: "available",
      trust_score: 75,
    });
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

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0D1B2A] to-[#1B2B3A] p-6 flex items-center justify-center">
      <Card className="max-w-3xl w-full shadow-2xl border-none">
        <CardHeader className="border-b bg-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-[#FFB703] rounded-xl flex items-center justify-center">
              <Truck className="w-6 h-6 text-[#0D1B2A]" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-2xl">Welcome to CarrierConnect</CardTitle>
              <p className="text-sm text-gray-600 mt-1">Let's get your driver profile set up</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Step {currentStep + 1} of {steps.length}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </CardHeader>

        <CardContent className="p-8">
          {/* Step Indicators */}
          <div className="flex justify-between mb-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentStep;
              const isCompleted = index < currentStep;
              
              return (
                <div key={index} className="flex flex-col items-center flex-1">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all ${
                      isActive
                        ? "bg-[#FFB703] text-[#0D1B2A] ring-4 ring-[#FFB703] ring-opacity-30"
                        : isCompleted
                        ? "bg-green-500 text-white"
                        : "bg-gray-200 text-gray-400"
                    }`}
                  >
                    {isCompleted ? <CheckCircle className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
                  </div>
                  <p className={`text-xs text-center ${isActive ? "font-semibold text-gray-900" : "text-gray-500"}`}>
                    {step.title}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Step Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {currentStep === 0 && (
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Full Name *</Label>
                      <Input
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <Label>Email *</Label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="john@example.com"
                      />
                    </div>
                    <div>
                      <Label>Phone</Label>
                      <Input
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                    <div>
                      <Label>Home City</Label>
                      <Input
                        value={formData.home_city}
                        onChange={(e) => setFormData({ ...formData, home_city: e.target.value })}
                        placeholder="Los Angeles"
                      />
                    </div>
                    <div>
                      <Label>Home State</Label>
                      <Input
                        value={formData.home_state}
                        onChange={(e) => setFormData({ ...formData, home_state: e.target.value })}
                        placeholder="CA"
                      />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>CDL Number *</Label>
                      <Input
                        value={formData.cdl_number}
                        onChange={(e) => setFormData({ ...formData, cdl_number: e.target.value })}
                        placeholder="CDL123456789"
                      />
                    </div>
                    <div>
                      <Label>CDL Class *</Label>
                      <Select
                        value={formData.cdl_class}
                        onValueChange={(value) => setFormData({ ...formData, cdl_class: value })}
                      >
                        <SelectTrigger>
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
                      <Label>CDL Expiry Date</Label>
                      <Input
                        type="date"
                        value={formData.cdl_expiry}
                        onChange={(e) => setFormData({ ...formData, cdl_expiry: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Medical Card Expiry</Label>
                      <Input
                        type="date"
                        value={formData.medical_card_expiry}
                        onChange={(e) => setFormData({ ...formData, medical_card_expiry: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-4">
                  <div>
                    <Label>Years of Experience</Label>
                    <Input
                      type="number"
                      value={formData.years_experience}
                      onChange={(e) => setFormData({ ...formData, years_experience: e.target.value })}
                      placeholder="5"
                    />
                  </div>
                  <div>
                    <Label>Endorsements</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {endorsements.map((end) => (
                        <Badge
                          key={end}
                          variant={formData.endorsements?.includes(end) ? "default" : "outline"}
                          className={`cursor-pointer ${
                            formData.endorsements?.includes(end) ? "bg-[#FFB703] text-[#0D1B2A]" : ""
                          }`}
                          onClick={() => toggleEndorsement(end)}
                        >
                          {end}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label>Bio</Label>
                    <Textarea
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      placeholder="Tell us about your driving experience..."
                      rows={4}
                    />
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-6">
                  <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 text-center">
                    <Sparkles className="w-12 h-12 mx-auto mb-3 text-[#FFB703]" />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      You're All Set!
                    </h3>
                    <p className="text-gray-600">
                      Your driver profile is ready. You can now start applying to jobs and building your career.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900">Profile Summary:</h4>
                    <div className="grid md:grid-cols-2 gap-3 text-sm">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 text-xs mb-1">Name</p>
                        <p className="font-semibold">{formData.full_name}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 text-xs mb-1">CDL Class</p>
                        <p className="font-semibold">{formData.cdl_class || "Not set"}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 text-xs mb-1">Experience</p>
                        <p className="font-semibold">{formData.years_experience || 0} years</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 text-xs mb-1">Location</p>
                        <p className="font-semibold">{formData.home_city}, {formData.home_state}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0}
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button
              onClick={handleNext}
              className="bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]"
            >
              {currentStep === steps.length - 1 ? "Complete Setup" : "Next"}
              {currentStep < steps.length - 1 && <ChevronRight className="w-4 h-4 ml-2" />}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}