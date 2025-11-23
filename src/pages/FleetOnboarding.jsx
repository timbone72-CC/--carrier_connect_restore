import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  Truck,
  Building,
  FileText,
  Sparkles
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function FleetOnboarding() {
  const [user, setUser] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    company_name: "",
    contact_email: "",
    contact_phone: "",
    headquarters_city: "",
    headquarters_state: "",
    fleet_size: "",
    dot_number: "",
    mc_number: "",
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
      contact_email: currentUser.email || "",
    });
  };

  const createFleetMutation = useMutation({
    mutationFn: (fleetData) => base44.entities.Fleet.create(fleetData),
    onSuccess: () => {
      toast.success("Welcome to CarrierConnect! Your fleet is ready.");
      navigate(createPageUrl("FleetDashboard"));
    },
  });

  const steps = [
    {
      title: "Company Information",
      icon: Building,
      fields: ["company_name", "contact_email", "contact_phone"],
    },
    {
      title: "Fleet Details",
      icon: Truck,
      fields: ["fleet_size", "headquarters_city", "headquarters_state"],
    },
    {
      title: "Compliance & Licensing",
      icon: FileText,
      fields: ["dot_number", "mc_number"],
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
    createFleetMutation.mutate({
      ...formData,
      manager_id: user.id,
      status: "active",
    });
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0D1B2A] to-[#1B2B3A] p-6 flex items-center justify-center">
      <Card className="max-w-3xl w-full shadow-2xl border-none">
        <CardHeader className="border-b bg-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-[#FFB703] rounded-xl flex items-center justify-center">
              <Building className="w-6 h-6 text-[#0D1B2A]" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-2xl">Welcome to CarrierConnect</CardTitle>
              <p className="text-sm text-gray-600 mt-1">Let's get your fleet set up</p>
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
                  <div>
                    <Label>Company Name *</Label>
                    <Input
                      value={formData.company_name}
                      onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                      placeholder="ABC Trucking Inc."
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Contact Email *</Label>
                      <Input
                        type="email"
                        value={formData.contact_email}
                        onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                        placeholder="contact@company.com"
                      />
                    </div>
                    <div>
                      <Label>Contact Phone</Label>
                      <Input
                        value={formData.contact_phone}
                        onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <Label>Fleet Size *</Label>
                    <Input
                      type="number"
                      value={formData.fleet_size}
                      onChange={(e) => setFormData({ ...formData, fleet_size: e.target.value })}
                      placeholder="50"
                    />
                    <p className="text-xs text-gray-500 mt-1">Number of vehicles in your fleet</p>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Headquarters City</Label>
                      <Input
                        value={formData.headquarters_city}
                        onChange={(e) => setFormData({ ...formData, headquarters_city: e.target.value })}
                        placeholder="Dallas"
                      />
                    </div>
                    <div>
                      <Label>Headquarters State</Label>
                      <Input
                        value={formData.headquarters_state}
                        onChange={(e) => setFormData({ ...formData, headquarters_state: e.target.value })}
                        placeholder="TX"
                      />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-4">
                  <div>
                    <Label>DOT Number *</Label>
                    <Input
                      value={formData.dot_number}
                      onChange={(e) => setFormData({ ...formData, dot_number: e.target.value })}
                      placeholder="DOT123456"
                    />
                    <p className="text-xs text-gray-500 mt-1">Department of Transportation number</p>
                  </div>
                  <div>
                    <Label>MC Number</Label>
                    <Input
                      value={formData.mc_number}
                      onChange={(e) => setFormData({ ...formData, mc_number: e.target.value })}
                      placeholder="MC123456"
                    />
                    <p className="text-xs text-gray-500 mt-1">Motor Carrier number</p>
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
                      Your fleet profile is ready. You can now start posting jobs and finding drivers.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900">Fleet Summary:</h4>
                    <div className="grid md:grid-cols-2 gap-3 text-sm">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 text-xs mb-1">Company Name</p>
                        <p className="font-semibold">{formData.company_name}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 text-xs mb-1">Fleet Size</p>
                        <p className="font-semibold">{formData.fleet_size || 0} vehicles</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 text-xs mb-1">DOT Number</p>
                        <p className="font-semibold">{formData.dot_number || "Not set"}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 text-xs mb-1">Location</p>
                        <p className="font-semibold">{formData.headquarters_city}, {formData.headquarters_state}</p>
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