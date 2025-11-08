import { api } from "@/convex/_generated/api";
import { useQuery, useMutation, useAction } from "convex/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FileText, Pill, User, Calendar, Droplet, AlertCircle, Phone, Plus, Loader2, Copy, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import type { Id } from "@/convex/_generated/dataModel";

export default function PatientDashboard() {
  const user = useQuery(api.users.currentUser);
  const reports = useQuery(api.medicalReports.getMyReports);
  const prescriptions = useQuery(api.prescriptions.getMyPrescriptions);
  const updateProfile = useMutation(api.patients.updatePatientProfile);
  const addReport = useMutation(api.medicalReports.addReport);
  const generateUploadUrl = useAction(api.medicalReports.generateUploadUrl);

  // Aadhaar OTP mutations
  const requestOtp = useMutation(api.aadhaar.requestOtp);
  const verifyOtp = useMutation(api.aadhaar.verifyOtp);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isAddingReport, setIsAddingReport] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "",
    dateOfBirth: "",
    bloodGroup: "",
    emergencyContact: "",
  });
  const [reportData, setReportData] = useState({
    reportType: "",
    title: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [reportFile, setReportFile] = useState<File | null>(null);
  // Copy indicator for Patient ID
  const [copied, setCopied] = useState(false);
  // Add: submitting state for Add Report
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  // Aadhaar verification state
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const handleUpdateProfile = async () => {
    try {
      await updateProfile(profileData);
      toast.success("Profile updated successfully");
      setIsEditingProfile(false);
    } catch (error) {
      toast.error("Failed to update profile");
    }
  };

  const handleAddReport = async () => {
    if (!user?.patientId) {
      toast.error("Missing Patient ID. Please ensure your account is set up as a patient.");
      return;
    }

    // Validate required fields
    if (!reportData.reportType.trim()) {
      toast.error("Please select a report type");
      return;
    }
    if (!reportData.title.trim()) {
      toast.error("Please enter a title");
      return;
    }
    if (!reportData.description.trim()) {
      toast.error("Please enter a description");
      return;
    }
    if (!reportData.date) {
      toast.error("Please pick a date");
      return;
    }

    // Optional file validation
    if (reportFile) {
      const allowed = ["image/", "application/pdf"];
      const isAllowed =
        allowed.some((p) => reportFile.type.startsWith(p)) || reportFile.type === "application/pdf";
      if (!isAllowed) {
        toast.error("Only images or PDF files are allowed");
        return;
      }
      const maxBytes = 10 * 1024 * 1024; // 10MB
      if (reportFile.size > maxBytes) {
        toast.error("File is too large (max 10MB)");
        return;
      }
    }

    try {
      setIsSubmittingReport(true);
      let uploadedFileId: Id<"_storage"> | undefined;

      if (reportFile) {
        const uploadUrl = await generateUploadUrl();
        const res = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": reportFile.type },
          body: reportFile,
        });
        if (!res.ok) {
          const txt = await res.text().catch(() => "");
          throw new Error(txt || "Upload failed. Please try again.");
        }
        const json = await res.json().catch(() => ({}));
        if (!json?.storageId) {
          throw new Error("Upload failed to return a file id.");
        }
        uploadedFileId = json.storageId as Id<"_storage">;
      }

      await addReport({
        patientId: user.patientId,
        ...reportData,
        ...(uploadedFileId ? { fileId: uploadedFileId } : {}),
      });

      toast.success("Report added successfully");
      setIsAddingReport(false);
      setReportData({
        reportType: "",
        title: "",
        description: "",
        date: new Date().toISOString().split("T")[0],
      });
      setReportFile(null);
    } catch (error: any) {
      toast.error(error?.message ?? "Failed to add report");
    } finally {
      setIsSubmittingReport(false);
    }
  };

  // Aadhaar handlers
  const handleSendOtp = async () => {
    try {
      if (!/^[0-9]{12}$/.test(aadhaarNumber)) {
        toast.error("Enter a valid 12-digit Aadhaar number");
        return;
      }
      const res = await requestOtp({ aadhaarNumber });
      setOtpSent(true);
      // Show OTP for testing purposes
      if (res?.code) {
        toast.success(`OTP sent to registered mobile (Test OTP: ${res.code})`);
      } else {
        toast.success("OTP sent to registered mobile");
      }
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to send OTP");
    }
  };

  const handleVerifyOtp = async () => {
    try {
      if (!otp || otp.length !== 6) {
        toast.error("Enter the 6-digit OTP");
        return;
      }
      await verifyOtp({ otp });
      toast.success("Aadhaar verified successfully");
      setOtp("");
      setOtpSent(false);
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to verify OTP");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Patient Dashboard</h1>
              <p className="text-muted-foreground mt-1">Manage your medical records</p>
            </div>
            <Badge
              variant="outline"
              className="text-sm px-4 py-2 flex items-center gap-2 cursor-pointer hover:bg-secondary/60 transition-colors"
              onClick={async () => {
                if (!user.patientId) return;
                try {
                  await navigator.clipboard.writeText(user.patientId);
                  setCopied(true);
                  toast.success("Patient ID copied");
                  setTimeout(() => setCopied(false), 1200);
                } catch {
                  toast.error("Failed to copy Patient ID");
                }
              }}
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>ID: {user.patientId}</span>
            </Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <Card className="transition-all hover:shadow-lg hover:-translate-y-0.5">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reports?.length || 0}</div>
              </CardContent>
            </Card>

            <Card className="transition-all hover:shadow-lg hover:-translate-y-0.5">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Prescriptions</CardTitle>
                <Pill className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {prescriptions?.filter((p) => p.status === "pending").length || 0}
                </div>
              </CardContent>
            </Card>

            <Card className="transition-all hover:shadow-lg hover:-translate-y-0.5">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Blood Group</CardTitle>
                <Droplet className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{user.bloodGroup || "Not Set"}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Enhanced Profile Card */}
            <Card className="relative overflow-hidden lg:col-span-1 border-primary/20 hover:border-primary/40 transition-all duration-300 group">
              {/* decorative blobs */}
              <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-primary/10 blur-2xl group-hover:bg-primary/20" />
              <div className="pointer-events-none absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-accent/10 blur-2xl group-hover:bg-accent/20" />

              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 ring-2 ring-primary/20">
                      <AvatarImage src={user.image ?? undefined} alt={user.name ?? 'User'} />
                      <AvatarFallback>{(user.name?.[0] ?? 'U').toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle>Profile Information</CardTitle>
                      <CardDescription className="text-xs">Keep your details up to date</CardDescription>
                    </div>
                  </div>

                  <Dialog open={isEditingProfile} onOpenChange={setIsEditingProfile}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => {
                        setProfileData({
                          name: user.name || "",
                          dateOfBirth: user.dateOfBirth || "",
                          bloodGroup: user.bloodGroup || "",
                          emergencyContact: user.emergencyContact || "",
                        });
                      }}>
                        Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit Profile</DialogTitle>
                        <DialogDescription>Update your personal information</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label>Name</Label>
                          <Input
                            value={profileData.name}
                            onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>Date of Birth</Label>
                          <Input
                            type="date"
                            value={profileData.dateOfBirth}
                            onChange={(e) => setProfileData({ ...profileData, dateOfBirth: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>Blood Group</Label>
                          <Select
                            value={profileData.bloodGroup}
                            onValueChange={(value) => setProfileData({ ...profileData, bloodGroup: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select blood group" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="A+">A+</SelectItem>
                              <SelectItem value="A-">A-</SelectItem>
                              <SelectItem value="B+">B+</SelectItem>
                              <SelectItem value="B-">B-</SelectItem>
                              <SelectItem value="AB+">AB+</SelectItem>
                              <SelectItem value="AB-">AB-</SelectItem>
                              <SelectItem value="O+">O+</SelectItem>
                              <SelectItem value="O-">O-</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Emergency Contact</Label>
                          <Input
                            value={profileData.emergencyContact}
                            onChange={(e) => setProfileData({ ...profileData, emergencyContact: e.target.value })}
                          />
                        </div>
                        <Button onClick={handleUpdateProfile} className="w-full">
                          Save Changes
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Name</p>
                    <p className="font-medium">{user.name || "Not set"}</p>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Date of Birth</p>
                    <p className="font-medium">{user.dateOfBirth || "Not set"}</p>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center gap-3">
                  <Droplet className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Blood Group</p>
                    <p className="font-medium">{user.bloodGroup || "Not set"}</p>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Emergency Contact</p>
                    <p className="font-medium">{user.emergencyContact || "Not set"}</p>
                  </div>
                </div>
                {user.allergies && user.allergies.length > 0 && (
                  <>
                    <Separator />
                    <div className="flex items-center gap-3">
                      <AlertCircle className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Allergies</p>
                        <p className="font-medium">{user.allergies.join(", ")}</p>
                      </div>
                    </div>
                  </>
                )}

                {/* Aadhaar linking / verification */}
                <Separator />
                {user.aadhaarVerified ? (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Aadhaar</p>
                      <p className="font-medium">
                        {user.aadhaarNumber
                          ? `**** **** **** ${user.aadhaarNumber.slice(-4)}`
                          : "Linked"}
                      </p>
                    </div>
                    <Badge>Verified</Badge>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <Label>Aadhaar Number</Label>
                      <Input
                        value={aadhaarNumber}
                        onChange={(e) => setAadhaarNumber(e.target.value.replace(/\\D/g, ""))}
                        placeholder="Enter 12-digit Aadhaar"
                        maxLength={12}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        We'll send an OTP to your Aadhaar-registered mobile number
                      </p>
                    </div>
                    {!otpSent ? (
                      <Button onClick={handleSendOtp} className="w-full">
                        Send OTP
                      </Button>
                    ) : (
                      <>
                        <div>
                          <Label>Enter OTP</Label>
                          <Input
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\\D/g, ""))}
                            placeholder="6-digit OTP"
                            maxLength={6}
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button onClick={handleVerifyOtp} className="flex-1">
                            Verify OTP
                          </Button>
                          <Button variant="outline" className="flex-1" onClick={handleSendOtp}>
                            Resend OTP
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Medical Reports</CardTitle>
                      <CardDescription>Your medical history and test results</CardDescription>
                    </div>
                    <Dialog open={isAddingReport} onOpenChange={setIsAddingReport}>
                      <DialogTrigger asChild>
                        <Button size="sm">
                          <Plus className="h-4 w-4 mr-2" />
                          Add Report
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add Medical Report</DialogTitle>
                          <DialogDescription>Add a new medical report to your records</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>Report Type</Label>
                            <Select
                              value={reportData.reportType}
                              onValueChange={(value) => setReportData({ ...reportData, reportType: value })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Lab Test">Lab Test</SelectItem>
                                <SelectItem value="Scan">Scan</SelectItem>
                                <SelectItem value="X-Ray">X-Ray</SelectItem>
                                <SelectItem value="MRI">MRI</SelectItem>
                                <SelectItem value="CT Scan">CT Scan</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Title</Label>
                            <Input
                              value={reportData.title}
                              onChange={(e) => setReportData({ ...reportData, title: e.target.value })}
                              placeholder="e.g., Blood Test Results"
                            />
                          </div>
                          <div>
                            <Label>Description</Label>
                            <Textarea
                              value={reportData.description}
                              onChange={(e) => setReportData({ ...reportData, description: e.target.value })}
                              placeholder="Enter report details"
                            />
                          </div>
                          <div>
                            <Label>Date</Label>
                            <Input
                              type="date"
                              value={reportData.date}
                              onChange={(e) => setReportData({ ...reportData, date: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label>Upload Report (Image or PDF)</Label>
                            <Input
                              type="file"
                              accept="image/*,application/pdf"
                              onChange={(e) => setReportFile(e.target.files?.[0] || null)}
                            />
                          </div>
                          <Button onClick={handleAddReport} className="w-full" disabled={isSubmittingReport}>
                            {isSubmittingReport ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Uploading...
                              </>
                            ) : (
                              "Add Report"
                            )}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  {!reports || reports.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No medical reports yet</p>
                  ) : (
                    <div className="space-y-3">
                      {reports.map((report) => (
                        <div key={report._id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="secondary">{report.reportType}</Badge>
                                <span className="text-sm text-muted-foreground">{report.date}</span>
                              </div>
                              <h4 className="font-medium">{report.title}</h4>
                              <p className="text-sm text-muted-foreground mt-1">{report.description}</p>
                              {report.fileUrl && (
                                <a
                                  href={report.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-primary underline mt-2 inline-block"
                                >
                                  View Attachment
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Prescriptions</CardTitle>
                  <CardDescription>Your current and past prescriptions</CardDescription>
                </CardHeader>
                <CardContent>
                  {!prescriptions || prescriptions.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No prescriptions yet</p>
                  ) : (
                    <div className="space-y-3">
                      {prescriptions.map((prescription) => (
                        <div key={prescription._id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="font-medium">Dr. {prescription.doctorName}</h4>
                              <p className="text-sm text-muted-foreground">{prescription.issuedDate}</p>
                            </div>
                            <Badge variant={prescription.status === "dispensed" ? "default" : "secondary"}>
                              {prescription.status}
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            <p className="text-sm"><span className="font-medium">Diagnosis:</span> {prescription.diagnosis}</p>
                            <div>
                              <p className="text-sm font-medium mb-1">Medications:</p>
                              {prescription.medications.map((med, idx) => (
                                <div key={idx} className="text-sm text-muted-foreground ml-4">
                                  • {med.name} - {med.dosage}, {med.frequency} for {med.duration}
                                </div>
                              ))}
                            </div>
                            {prescription.notes && (
                              <p className="text-sm text-muted-foreground">Notes: {prescription.notes}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}