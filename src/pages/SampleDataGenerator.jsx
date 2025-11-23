import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Database, Zap, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function SampleDataGenerator() {
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [counts, setCounts] = useState({
    drivers: 20,
    fleets: 5,
    jobs: 30,
    applications: 40,
    reviews: 25,
  });

  const generateSampleData = async () => {
    setGenerating(true);
    setProgress(0);

    try {
      // Generate Fleets
      setProgress(10);
      const fleetData = Array(counts.fleets).fill(0).map((_, i) => ({
        company_name: `${["Swift Transport", "Prime Inc", "CR England", "Werner Enterprises", "JB Hunt"][i % 5]} ${i + 1}`,
        contact_email: `fleet${i + 1}@example.com`,
        contact_phone: `+1-555-${String(1000 + i).padStart(4, '0')}`,
        fleet_size: Math.floor(Math.random() * 500) + 50,
        headquarters_city: ["Phoenix", "Dallas", "Chicago", "Atlanta", "Los Angeles"][i % 5],
        headquarters_state: ["AZ", "TX", "IL", "GA", "CA"][i % 5],
        dot_number: `DOT-${100000 + i}`,
        mc_number: `MC-${200000 + i}`,
        manager_id: "sample-manager-id",
        status: "active",
      }));
      
      await base44.entities.Fleet.bulkCreate(fleetData);
      setProgress(25);

      // Generate Drivers
      const driverData = Array(counts.drivers).fill(0).map((_, i) => ({
        full_name: [
          "John Smith", "Sarah Johnson", "Michael Williams", "Emily Brown", 
          "David Jones", "Jessica Garcia", "Robert Miller", "Jennifer Davis",
          "William Rodriguez", "Mary Martinez", "James Anderson", "Patricia Taylor",
          "Christopher Thomas", "Linda Jackson", "Daniel White", "Barbara Harris",
          "Matthew Martin", "Elizabeth Thompson", "Joseph Moore", "Susan Lee"
        ][i % 20],
        email: `driver${i + 1}@example.com`,
        phone: `+1-555-${String(2000 + i).padStart(4, '0')}`,
        cdl_number: `CDL-${String(300000 + i).padStart(8, '0')}`,
        cdl_class: ["A", "A", "A", "B", "C"][Math.floor(Math.random() * 5)],
        cdl_expiry: new Date(Date.now() + Math.random() * 365 * 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        medical_card_expiry: new Date(Date.now() + Math.random() * 365 * 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        years_experience: Math.floor(Math.random() * 20) + 1,
        endorsements: [["Hazmat", "Tanker"], ["Doubles/Triples"], ["Hazmat"], [], ["Tanker", "Doubles/Triples"]][Math.floor(Math.random() * 5)],
        home_city: ["Phoenix", "Dallas", "Chicago", "Atlanta", "Los Angeles", "Houston", "Miami", "Seattle"][i % 8],
        home_state: ["AZ", "TX", "IL", "GA", "CA", "TX", "FL", "WA"][i % 8],
        trust_score: Math.floor(Math.random() * 30) + 70,
        status: ["available", "employed", "available", "available"][Math.floor(Math.random() * 4)],
        bio: "Experienced professional driver with excellent safety record and customer service skills.",
      }));
      
      await base44.entities.Driver.bulkCreate(driverData);
      setProgress(50);

      // Generate Jobs
      const jobData = Array(counts.jobs).fill(0).map((_, i) => ({
        fleet_id: "sample-fleet-id",
        title: [
          "Regional CDL-A Driver", "OTR Flatbed Driver", "Local Delivery Driver",
          "Tanker Driver Needed", "Dedicated Route Driver", "Refrigerated Transport",
          "Long Haul Driver", "Team Driver Position", "Solo Driver Opportunity"
        ][i % 9],
        description: "Join our growing fleet and enjoy competitive pay, excellent benefits, and modern equipment.",
        job_type: ["local", "regional", "otr", "dedicated"][Math.floor(Math.random() * 4)],
        origin_city: ["Phoenix", "Dallas", "Chicago", "Atlanta", "Los Angeles"][i % 5],
        origin_state: ["AZ", "TX", "IL", "GA", "CA"][i % 5],
        destination_city: ["New York", "Miami", "Denver", "Seattle", "Boston"][i % 5],
        destination_state: ["NY", "FL", "CO", "WA", "MA"][i % 5],
        pay_rate: parseFloat((Math.random() * 0.4 + 0.5).toFixed(2)),
        pay_type: ["per_mile", "per_load", "hourly", "salary"][Math.floor(Math.random() * 4)],
        start_date: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        requirements: ["CDL Class A", "2+ years experience", "Clean driving record"],
        benefits: ["Health Insurance", "401k", "Paid Time Off", "Home Weekly"],
        status: ["open", "open", "open", "filled", "closed"][Math.floor(Math.random() * 5)],
        posted_date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        miles: Math.floor(Math.random() * 2000) + 500,
        duration_days: Math.floor(Math.random() * 10) + 2,
        load_type: ["dry_van", "refrigerated", "flatbed", "tanker", "other"][Math.floor(Math.random() * 5)],
      }));
      
      await base44.entities.Job.bulkCreate(jobData);
      setProgress(75);

      // Generate Applications
      const applicationData = Array(counts.applications).fill(0).map((_, i) => ({
        job_id: "sample-job-id",
        driver_id: "sample-driver-id",
        status: ["pending", "reviewed", "accepted", "rejected"][Math.floor(Math.random() * 4)],
        cover_letter: "I am very interested in this position and believe my experience makes me a great fit.",
        applied_date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        match_score: Math.floor(Math.random() * 30) + 70,
      }));
      
      await base44.entities.Application.bulkCreate(applicationData);
      setProgress(90);

      // Generate Reviews
      const reviewData = Array(counts.reviews).fill(0).map((_, i) => ({
        driver_id: "sample-driver-id",
        reviewer_id: "sample-reviewer-id",
        fleet_id: "sample-fleet-id",
        rating: Math.floor(Math.random() * 2) + 4,
        review_text: "Excellent driver, professional and reliable. Would definitely work with again.",
        categories: {
          professionalism: Math.floor(Math.random() * 2) + 4,
          reliability: Math.floor(Math.random() * 2) + 4,
          safety: Math.floor(Math.random() * 2) + 4,
          communication: Math.floor(Math.random() * 2) + 4,
        },
        verified: Math.random() > 0.3,
      }));
      
      await base44.entities.Review.bulkCreate(reviewData);
      setProgress(100);

      toast.success("Sample data generated successfully!");
    } catch (error) {
      toast.error("Failed to generate sample data: " + error.message);
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          <Database className="w-8 h-8 inline text-[#FFB703] mr-2" />
          Sample Data Generator
        </h1>
        <p className="text-gray-600">Generate realistic test data for development and demos</p>
      </motion.div>

      <Card className="shadow-lg border-none border-l-4 border-yellow-500 bg-yellow-50">
        <CardContent className="p-6">
          <div className="flex gap-3">
            <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Warning</h3>
              <p className="text-sm text-gray-700">
                This will create sample data in your database. This is meant for testing and development only.
                Generated data will have placeholder IDs and may not be fully functional.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle>Data Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="drivers">Number of Drivers</Label>
              <Input
                id="drivers"
                type="number"
                value={counts.drivers}
                onChange={(e) => setCounts({ ...counts, drivers: parseInt(e.target.value) || 0 })}
                className="mt-2"
                disabled={generating}
              />
            </div>
            <div>
              <Label htmlFor="fleets">Number of Fleets</Label>
              <Input
                id="fleets"
                type="number"
                value={counts.fleets}
                onChange={(e) => setCounts({ ...counts, fleets: parseInt(e.target.value) || 0 })}
                className="mt-2"
                disabled={generating}
              />
            </div>
            <div>
              <Label htmlFor="jobs">Number of Jobs</Label>
              <Input
                id="jobs"
                type="number"
                value={counts.jobs}
                onChange={(e) => setCounts({ ...counts, jobs: parseInt(e.target.value) || 0 })}
                className="mt-2"
                disabled={generating}
              />
            </div>
            <div>
              <Label htmlFor="applications">Number of Applications</Label>
              <Input
                id="applications"
                type="number"
                value={counts.applications}
                onChange={(e) => setCounts({ ...counts, applications: parseInt(e.target.value) || 0 })}
                className="mt-2"
                disabled={generating}
              />
            </div>
            <div>
              <Label htmlFor="reviews">Number of Reviews</Label>
              <Input
                id="reviews"
                type="number"
                value={counts.reviews}
                onChange={(e) => setCounts({ ...counts, reviews: parseInt(e.target.value) || 0 })}
                className="mt-2"
                disabled={generating}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {generating && (
        <Card className="shadow-lg border-none">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Generating data...</span>
                <span className="text-sm text-gray-600">{progress}%</span>
              </div>
              <Progress value={progress} className="h-3" />
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Please wait while we create your sample data</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="shadow-lg border-none">
        <CardContent className="p-6">
          <Button
            onClick={generateSampleData}
            disabled={generating}
            className="w-full bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A] h-14 text-lg"
          >
            {generating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Zap className="w-5 h-5 mr-2" />
                Generate Sample Data
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="text-lg">What Gets Generated</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                Fleet companies with realistic details
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                Driver profiles with CDL info and experience
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                Job postings across different types
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                Applications with match scores
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                Reviews with ratings and feedback
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-none">
          <CardHeader>
            <CardTitle className="text-lg">Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium">Total Records</span>
                <Badge className="bg-[#FFB703] text-[#0D1B2A]">
                  {Object.values(counts).reduce((a, b) => a + b, 0)}
                </Badge>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                {Object.entries(counts).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="capitalize">{key}:</span>
                    <span className="font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}