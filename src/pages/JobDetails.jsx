import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import {
  MapPin,
  DollarSign,
  Clock,
  Truck,
  Calendar,
  TrendingUp,
  Award,
  CheckCircle2,
  ArrowLeft,
  Send
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function JobDetails() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [job, setJob] = useState(null);
  const [fleet, setFleet] = useState(null);
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [hasApplied, setHasApplied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const urlParams = new URLSearchParams(window.location.search);
    const jobId = urlParams.get("id");
    
    if (!jobId) {
      toast.error("Job not found");
      navigate(createPageUrl("JobBoard"));
      return;
    }

    const jobs = await base44.entities.Job.filter({ id: jobId });
    if (jobs.length === 0) {
      toast.error("Job not found");
      navigate(createPageUrl("JobBoard"));
      return;
    }

    const jobData = jobs[0];
    setJob(jobData);

    // Load fleet info
    const fleets = await base44.entities.Fleet.filter({ id: jobData.fleet_id });
    if (fleets.length > 0) {
      setFleet(fleets[0]);
    }

    // Load user and check if already applied
    const currentUser = await base44.auth.me();
    setUser(currentUser);

    const drivers = await base44.entities.Driver.filter({ user_id: currentUser.id });
    if (drivers.length > 0) {
      setDriverProfile(drivers[0]);
      
      // Check existing applications
      const apps = await base44.entities.Application.filter({
        job_id: jobId,
        driver_id: drivers[0].id
      });
      
      if (apps.length > 0) {
        setHasApplied(true);
      }
    }

    setIsLoading(false);
  };

  const applyMutation = useMutation({
    mutationFn: async () => {
      if (!driverProfile) {
        throw new Error("Please complete your driver profile first");
      }

      return base44.entities.Application.create({
        job_id: job.id,
        driver_id: driverProfile.id,
        cover_letter: coverLetter,
        status: "pending",
        applied_date: new Date().toISOString()
      });
    },
    onSuccess: () => {
      toast.success("Application submitted successfully!");
      setHasApplied(true);
      queryClient.invalidateQueries(["my-applications"]);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to submit application");
    }
  });

  const handleApply = () => {
    if (!coverLetter.trim()) {
      toast.error("Please write a cover letter");
      return;
    }
    applyMutation.mutate();
  };

  if (isLoading || !job) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FFB703]"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <Button
          variant="outline"
          size="icon"
          onClick={() => navigate(createPageUrl("JobBoard"))}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
          <p className="text-gray-600">
            {fleet?.company_name || "Fleet Company"} • Posted {new Date(job.posted_date || job.created_date).toLocaleDateString()}
          </p>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Job Details */}
        <Card className="lg:col-span-2 shadow-lg border-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#FFB703]" />
              Job Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Key Info */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <MapPin className="w-6 h-6 text-[#FFB703]" />
                <div>
                  <p className="text-xs text-gray-600">Route</p>
                  <p className="font-semibold">
                    {job.origin_city}, {job.origin_state} → {job.destination_city}, {job.destination_state}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-600" />
                <div>
                  <p className="text-xs text-gray-600">Pay</p>
                  <p className="font-semibold text-lg">
                    ${job.pay_rate} <span className="text-sm font-normal">{job.pay_type.replace("_", " ")}</span>
                  </p>
                </div>
              </div>
              {job.miles && (
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                  <div>
                    <p className="text-xs text-gray-600">Distance</p>
                    <p className="font-semibold">{job.miles} miles</p>
                  </div>
                </div>
              )}
              {job.duration_days && (
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <Clock className="w-6 h-6 text-purple-600" />
                  <div>
                    <p className="text-xs text-gray-600">Duration</p>
                    <p className="font-semibold">{job.duration_days} days</p>
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            {job.description && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-700">{job.description}</p>
              </div>
            )}

            {/* Job Type & Load Type */}
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-blue-100 text-blue-800 px-3 py-1">
                <Truck className="w-3 h-3 mr-1" />
                {job.job_type?.toUpperCase()}
              </Badge>
              <Badge variant="outline" className="px-3 py-1">
                {job.load_type?.replace("_", " ")}
              </Badge>
            </div>

            {/* Requirements */}
            {job.requirements && job.requirements.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#FFB703]" />
                  Requirements
                </h3>
                <ul className="space-y-2">
                  {job.requirements.map((req, index) => (
                    <li key={index} className="flex items-center gap-2 text-gray-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#FFB703]" />
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Benefits */}
            {job.benefits && job.benefits.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#FFB703]" />
                  Benefits
                </h3>
                <ul className="space-y-2">
                  {job.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-center gap-2 text-gray-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-600" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Start Date */}
            {job.start_date && (
              <div className="flex items-center gap-2 text-gray-700">
                <Calendar className="w-5 h-5 text-[#FFB703]" />
                <span>
                  <span className="font-semibold">Start Date:</span> {new Date(job.start_date).toLocaleDateString()}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Apply Section */}
        <div className="space-y-6">
          {/* Fleet Info */}
          {fleet && (
            <Card className="shadow-lg border-none">
              <CardHeader>
                <CardTitle className="text-lg">About the Fleet</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Company</p>
                  <p className="font-semibold text-gray-900">{fleet.company_name}</p>
                </div>
                {fleet.headquarters_city && (
                  <div>
                    <p className="text-sm text-gray-600">Location</p>
                    <p className="font-semibold text-gray-900">
                      {fleet.headquarters_city}, {fleet.headquarters_state}
                    </p>
                  </div>
                )}
                {fleet.fleet_size && (
                  <div>
                    <p className="text-sm text-gray-600">Fleet Size</p>
                    <p className="font-semibold text-gray-900">{fleet.fleet_size} vehicles</p>
                  </div>
                )}
                {fleet.dot_number && (
                  <div>
                    <p className="text-sm text-gray-600">DOT Number</p>
                    <p className="font-semibold text-gray-900">{fleet.dot_number}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Application Form */}
          {!hasApplied ? (
            <Card className="shadow-lg border-none">
              <CardHeader>
                <CardTitle className="text-lg">Apply for this Job</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="cover_letter">Cover Letter *</Label>
                  <Textarea
                    id="cover_letter"
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    rows={6}
                    placeholder="Tell the fleet manager why you're a great fit for this job..."
                    className="mt-1"
                  />
                </div>
                <Button
                  onClick={handleApply}
                  disabled={applyMutation.isPending || !coverLetter.trim()}
                  className="w-full bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]"
                >
                  {applyMutation.isPending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-[#0D1B2A] border-t-transparent rounded-full animate-spin mr-2" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Submit Application
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="shadow-lg border-none border-l-4 border-green-500">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="font-semibold text-gray-900">Already Applied</p>
                    <p className="text-sm text-gray-600">You've already applied to this job</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate(createPageUrl("MyApplications"))}
                >
                  View My Applications
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}