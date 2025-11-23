import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Download,
  Trash2,
  Eye
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import ConfirmDialog from "../components/ConfirmDialog";
import { toast } from "sonner";

export default function Documents() {
  const [user, setUser] = useState(null);
  const [driverProfile, setDriverProfile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const queryClient = useQueryClient();

  const [documents, setDocuments] = useState({
    cdl_front: null,
    cdl_back: null,
    medical_card: null,
    insurance: null,
    vehicle_registration: null,
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
    
    const drivers = await base44.entities.Driver.filter({ user_id: currentUser.id });
    if (drivers.length > 0) {
      setDriverProfile(drivers[0]);
      // Load existing documents from driver profile if they exist
      // In a real app, you'd have a separate documents field
    }
  };

  const uploadMutation = useMutation({
    mutationFn: async ({ file, docType }) => {
      setUploading(true);
      setUploadProgress(20);
      
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      setUploadProgress(80);
      
      // Update driver profile with document URL
      // In a real app, you'd store this in a separate documents entity
      await base44.entities.Driver.update(driverProfile.id, {
        [`${docType}_url`]: file_url,
      });
      
      setUploadProgress(100);
      return { docType, file_url };
    },
    onSuccess: ({ docType, file_url }) => {
      toast.success("Document uploaded successfully!");
      setDocuments(prev => ({ ...prev, [docType]: file_url }));
      queryClient.invalidateQueries(["driver-profile"]);
      setUploading(false);
      setUploadProgress(0);
    },
    onError: () => {
      toast.error("Upload failed");
      setUploading(false);
      setUploadProgress(0);
    },
  });

  const handleFileUpload = async (e, docType) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10MB");
      return;
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG, and PDF files are allowed");
      return;
    }

    uploadMutation.mutate({ file, docType });
  };

  const documentTypes = [
    {
      key: "cdl_front",
      title: "CDL - Front",
      description: "Upload the front side of your Commercial Driver's License",
      icon: FileText,
      required: true,
    },
    {
      key: "cdl_back",
      title: "CDL - Back",
      description: "Upload the back side of your Commercial Driver's License",
      icon: FileText,
      required: true,
    },
    {
      key: "medical_card",
      title: "Medical Card",
      description: "Upload your current DOT medical examination certificate",
      icon: FileText,
      required: true,
    },
    {
      key: "insurance",
      title: "Insurance",
      description: "Upload proof of insurance",
      icon: FileText,
      required: false,
    },
    {
      key: "vehicle_registration",
      title: "Vehicle Registration",
      description: "Upload vehicle registration documents",
      icon: FileText,
      required: false,
    },
  ];

  const uploadedCount = Object.values(documents).filter(Boolean).length;
  const requiredCount = documentTypes.filter(d => d.required).length;
  const completionRate = Math.round((uploadedCount / documentTypes.length) * 100);

  return (
    <div className="p-6 space-y-6 bg-[#F5F6FA]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          <FileText className="w-8 h-8 inline text-[#FFB703] mr-2" />
          Document Management
        </h1>
        <p className="text-gray-600">Upload and manage your compliance documents</p>
      </motion.div>

      {/* Progress */}
      <Card className="shadow-lg border-none">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-3">
            <div>
              <p className="text-sm font-medium text-gray-700">Document Upload Progress</p>
              <p className="text-xs text-gray-500 mt-1">
                {uploadedCount} of {documentTypes.length} documents uploaded
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-[#FFB703]">{completionRate}%</p>
            </div>
          </div>
          <Progress value={completionRate} className="h-3" />
        </CardContent>
      </Card>

      {/* Upload Progress */}
      {uploading && (
        <Card className="shadow-lg border-none border-l-4 border-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <Upload className="w-5 h-5 text-blue-600 animate-pulse" />
              <p className="font-semibold">Uploading document...</p>
            </div>
            <Progress value={uploadProgress} className="h-2" />
          </CardContent>
        </Card>
      )}

      {/* Document Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {documentTypes.map((docType, index) => (
          <motion.div
            key={docType.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className={`shadow-lg border-none ${documents[docType.key] ? "border-l-4 border-green-500" : ""}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <docType.icon className="w-5 h-5 text-[#FFB703]" />
                      {docType.title}
                      {docType.required && (
                        <Badge className="bg-red-100 text-red-800">Required</Badge>
                      )}
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-2">{docType.description}</p>
                  </div>
                  {documents[docType.key] && (
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {documents[docType.key] ? (
                  <div className="space-y-3">
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="text-sm font-semibold text-green-800 mb-1">Document Uploaded</p>
                      <p className="text-xs text-gray-600">
                        Uploaded on {new Date().toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDocuments(prev => ({ ...prev, [docType.key]: null }))}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <Label
                      htmlFor={`upload-${docType.key}`}
                      className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-[#FFB703] transition-colors"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-gray-400" />
                        <p className="mb-1 text-sm text-gray-600">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">PDF, PNG, or JPG (MAX. 10MB)</p>
                      </div>
                      <Input
                        id={`upload-${docType.key}`}
                        type="file"
                        className="hidden"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={(e) => handleFileUpload(e, docType.key)}
                        disabled={uploading}
                      />
                    </Label>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Help Card */}
      <Card className="shadow-lg border-none bg-blue-50">
        <CardContent className="p-6">
          <div className="flex gap-4">
            <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Document Guidelines</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• All documents must be clear and legible</li>
                <li>• CDL and Medical Card documents are required for compliance</li>
                <li>• Maximum file size: 10MB per document</li>
                <li>• Accepted formats: PDF, PNG, JPG</li>
                <li>• Documents are securely stored and encrypted</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}