import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Briefcase, Plus, Edit, Trash2, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ExportMenu from "../components/ExportMenu";
import ConfirmDialog from "../components/ConfirmDialog";
import { toast } from "sonner";

export default function JobManagement() {
  const [user, setUser] = useState(null);
  const [fleet, setFleet] = useState(null);
  const [editingJob, setEditingJob] = useState(null);
  const [deleteJob, setDeleteJob] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    job_type: "regional",
    origin_city: "",
    origin_state: "",
    destination_city: "",
    destination_state: "",
    pay_rate: "",
    pay_type: "per_mile",
    start_date: "",
    miles: "",
    duration_days: "",
    load_type: "dry_van",
    requirements: [],
    benefits: [],
    status: "open",
  });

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

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["fleet-jobs", fleet?.id],
    queryFn: () => fleet ? base44.entities.Job.filter({ fleet_id: fleet.id }) : [],
    enabled: !!fleet,
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editingJob) {
        return base44.entities.Job.update(editingJob.id, data);
      } else {
        return base44.entities.Job.create({ ...data, fleet_id: fleet.id, posted_date: new Date().toISOString() });
      }
    },
    onSuccess: () => {
      toast.success(editingJob ? "Job updated!" : "Job posted!");
      queryClient.invalidateQueries(["fleet-jobs"]);
      resetForm();
      setIsDialogOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (jobId) => base44.entities.Job.delete(jobId),
    onSuccess: () => {
      toast.success("Job deleted");
      queryClient.invalidateQueries(["fleet-jobs"]);
      setDeleteJob(null);
    },
  });

  const handleSave = () => {
    const data = {
      ...formData,
      pay_rate: parseFloat(formData.pay_rate),
      miles: formData.miles ? parseFloat(formData.miles) : undefined,
      duration_days: formData.duration_days ? parseFloat(formData.duration_days) : undefined,
    };
    saveMutation.mutate(data);
  };

  const handleEdit = (job) => {
    setEditingJob(job);
    setFormData(job);
    setIsDialogOpen(true);
  };

  const handleDelete = () => {
    if (deleteJob) {
      deleteMutation.mutate(deleteJob.id);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      job_type: "regional",
      origin_city: "",
      origin_state: "",
      destination_city: "",
      destination_state: "",
      pay_rate: "",
      pay_type: "per_mile",
      start_date: "",
      miles: "",
      duration_days: "",
      load_type: "dry_van",
      requirements: [],
      benefits: [],
      status: "open",
    });
    setEditingJob(null);
  };

  const openJobs = jobs.filter(j => j.status === "open");
  const filledJobs = jobs.filter(j => j.status === "filled");
  const closedJobs = jobs.filter(j => j.status === "closed");

  const JobCard = ({ job }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 mb-2">{job.title}</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge className="bg-blue-100 text-blue-800">
                {job.job_type?.toUpperCase()}
              </Badge>
              <Badge variant="outline">
                {job.load_type?.replace("_", " ")}
              </Badge>
              <Badge className="bg-green-100 text-green-800">
                ${job.pay_rate} {job.pay_type?.replace("_", " ")}
              </Badge>
            </div>
            <p className="text-sm text-gray-600 mb-2">
              {job.origin_city}, {job.origin_state} → {job.destination_city}, {job.destination_state}
            </p>
            {job.description && (
              <p className="text-sm text-gray-500 line-clamp-2">{job.description}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => handleEdit(job)}>
            <Edit className="w-4 h-4 mr-1" />
            Edit
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setDeleteJob(job)}>
            <Trash2 className="w-4 h-4 text-red-500" />
          </Button>
        </div>
      </CardContent>
    </Card>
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Job Management</h1>
          <p className="text-gray-600">Create and manage your job postings</p>
        </div>
        <div className="flex gap-2">
          <ExportMenu 
            data={jobs}
            filename="fleet-jobs"
            columns={["title", "job_type", "origin_city", "destination_city", "pay_rate", "status"]}
          />
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button className="bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]">
                <Plus className="w-4 h-4 mr-2" />
                Post New Job
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingJob ? "Edit Job" : "Post New Job"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Job Title</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Regional CDL-A Driver"
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    placeholder="Describe the job responsibilities..."
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Job Type</Label>
                    <Select value={formData.job_type} onValueChange={(val) => setFormData({ ...formData, job_type: val })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="local">Local</SelectItem>
                        <SelectItem value="regional">Regional</SelectItem>
                        <SelectItem value="otr">OTR</SelectItem>
                        <SelectItem value="dedicated">Dedicated</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Load Type</Label>
                    <Select value={formData.load_type} onValueChange={(val) => setFormData({ ...formData, load_type: val })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dry_van">Dry Van</SelectItem>
                        <SelectItem value="refrigerated">Refrigerated</SelectItem>
                        <SelectItem value="flatbed">Flatbed</SelectItem>
                        <SelectItem value="tanker">Tanker</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Origin City</Label>
                    <Input
                      value={formData.origin_city}
                      onChange={(e) => setFormData({ ...formData, origin_city: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Origin State</Label>
                    <Input
                      value={formData.origin_state}
                      onChange={(e) => setFormData({ ...formData, origin_state: e.target.value })}
                      placeholder="e.g., CA"
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Destination City</Label>
                    <Input
                      value={formData.destination_city}
                      onChange={(e) => setFormData({ ...formData, destination_city: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Destination State</Label>
                    <Input
                      value={formData.destination_state}
                      onChange={(e) => setFormData({ ...formData, destination_state: e.target.value })}
                      placeholder="e.g., TX"
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label>Pay Rate</Label>
                    <Input
                      type="number"
                      value={formData.pay_rate}
                      onChange={(e) => setFormData({ ...formData, pay_rate: e.target.value })}
                      placeholder="0.60"
                    />
                  </div>
                  <div>
                    <Label>Pay Type</Label>
                    <Select value={formData.pay_type} onValueChange={(val) => setFormData({ ...formData, pay_type: val })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="per_mile">Per Mile</SelectItem>
                        <SelectItem value="per_load">Per Load</SelectItem>
                        <SelectItem value="hourly">Hourly</SelectItem>
                        <SelectItem value="salary">Salary</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Miles</Label>
                    <Input
                      type="number"
                      value={formData.miles}
                      onChange={(e) => setFormData({ ...formData, miles: e.target.value })}
                      placeholder="500"
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Start Date</Label>
                    <Input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Duration (Days)</Label>
                    <Input
                      type="number"
                      value={formData.duration_days}
                      onChange={(e) => setFormData({ ...formData, duration_days: e.target.value })}
                      placeholder="3"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave} className="bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]">
                    {editingJob ? "Update Job" : "Post Job"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{openJobs.length}</p>
              <p className="text-xs text-gray-600">Open Jobs</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{filledJobs.length}</p>
              <p className="text-xs text-gray-600">Filled Jobs</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-none">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-600">{closedJobs.length}</p>
              <p className="text-xs text-gray-600">Closed Jobs</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Jobs List */}
      <Card className="shadow-lg border-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[#FFB703]" />
            Your Job Postings ({jobs.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="open">
            <TabsList>
              <TabsTrigger value="open">Open ({openJobs.length})</TabsTrigger>
              <TabsTrigger value="filled">Filled ({filledJobs.length})</TabsTrigger>
              <TabsTrigger value="closed">Closed ({closedJobs.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="open" className="space-y-4 mt-4">
              {openJobs.length > 0 ? (
                openJobs.map(job => <JobCard key={job.id} job={job} />)
              ) : (
                <p className="text-center py-8 text-gray-500">No open jobs</p>
              )}
            </TabsContent>

            <TabsContent value="filled" className="space-y-4 mt-4">
              {filledJobs.length > 0 ? (
                filledJobs.map(job => <JobCard key={job.id} job={job} />)
              ) : (
                <p className="text-center py-8 text-gray-500">No filled jobs</p>
              )}
            </TabsContent>

            <TabsContent value="closed" className="space-y-4 mt-4">
              {closedJobs.length > 0 ? (
                closedJobs.map(job => <JobCard key={job.id} job={job} />)
              ) : (
                <p className="text-center py-8 text-gray-500">No closed jobs</p>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!deleteJob}
        onOpenChange={(open) => !open && setDeleteJob(null)}
        onConfirm={handleDelete}
        title="Delete Job?"
        description={`Are you sure you want to delete "${deleteJob?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="destructive"
      />
    </div>
  );
}