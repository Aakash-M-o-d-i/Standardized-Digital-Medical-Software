import { api } from "@/convex/_generated/api";
import { useQuery, useMutation } from "convex/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, Plus, FileText, Pill, User, Calendar, Droplet, AlertCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function DoctorDashboard() {
  const user = useQuery(api.users.currentUser);
  const [searchPatientId, setSearchPatientId] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const patient = useQuery(
    api.patients.getPatientByPatientId,
    selectedPatientId ? { patientId: selectedPatientId } : "skip"
  );
  const reports = useQuery(
    api.medicalReports.getPatientReports,
    selectedPatientId ? { patientId: selectedPatientId } : "skip"
  );
  const prescriptions = useQuery(
    api.prescriptions.getPatientPrescriptions,
    selectedPatientId ? { patientId: selectedPatientId } : "skip"
  );
  const createPrescription = useMutation(api.prescriptions.createPrescription);

  const [isCreatingPrescription, setIsCreatingPrescription] = useState(false);
  const [prescriptionData, setPrescriptionData] = useState({
    diagnosis: "",
    notes: "",
    medications: [{ name: "", dosage: "", frequency: "", duration: "" }],
  });

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const handleSearch = () => {
    if (searchPatientId.trim()) {
      setSelectedPatientId(searchPatientId.trim());
    }
  };

  const handleAddMedication = () => {
    setPrescriptionData({
      ...prescriptionData,
      medications: [...prescriptionData.medications, { name: "", dosage: "", frequency: "", duration: "" }],
    });
  };

  const handleRemoveMedication = (index: number) => {
    setPrescriptionData({
      ...prescriptionData,
      medications: prescriptionData.medications.filter((_, i) => i !== index),
    });
  };

  const handleMedicationChange = (index: number, field: string, value: string) => {
    const newMedications = [...prescriptionData.medications];
    newMedications[index] = { ...newMedications[index], [field]: value };
    setPrescriptionData({ ...prescriptionData, medications: newMedications });
  };

  const handleCreatePrescription = async () => {
    if (!selectedPatientId) return;
    try {
      await createPrescription({
        patientId: selectedPatientId,
        diagnosis: prescriptionData.diagnosis,
        notes: prescriptionData.notes,
        medications: prescriptionData.medications,
        issuedDate: new Date().toISOString().split("T")[0],
      });
      toast.success("Prescription created successfully");
      setIsCreatingPrescription(false);
      setPrescriptionData({
        diagnosis: "",
        notes: "",
        medications: [{ name: "", dosage: "", frequency: "", duration: "" }],
      });
    } catch (error) {
      toast.error("Failed to create prescription");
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
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight">Doctor Dashboard</h1>
            <p className="text-muted-foreground mt-1">Search and manage patient records</p>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Search Patient</CardTitle>
              <CardDescription>Enter patient ID to view medical records</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <div className="flex-1">
                  <Input
                    placeholder="Enter Patient ID (e.g., PAT123456789)"
                    value={searchPatientId}
                    onChange={(e) => setSearchPatientId(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  />
                </div>
                <Button onClick={handleSearch}>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </div>
            </CardContent>
          </Card>

          {selectedPatientId && patient === null && (
            <Card>
              <CardContent className="py-8">
                <p className="text-center text-muted-foreground">Patient not found</p>
              </CardContent>
            </Card>
          )}

          {patient && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle>Patient Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Name</p>
                      <p className="font-medium">{patient.name || "Not set"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Patient ID</p>
                      <p className="font-medium">{patient.patientId}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Date of Birth</p>
                      <p className="font-medium">{patient.dateOfBirth || "Not set"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Droplet className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Blood Group</p>
                      <p className="font-medium">{patient.bloodGroup || "Not set"}</p>
                    </div>
                  </div>
                  {patient.allergies && patient.allergies.length > 0 && (
                    <div className="flex items-center gap-3">
                      <AlertCircle className="h-4 w-4 text-destructive" />
                      <div>
                        <p className="text-sm text-muted-foreground">Allergies</p>
                        <p className="font-medium text-destructive">{patient.allergies.join(", ")}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Medical History</CardTitle>
                        <CardDescription>Previous reports and test results</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {!reports || reports.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">No medical reports</p>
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
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Prescriptions</CardTitle>
                        <CardDescription>Patient prescription history</CardDescription>
                      </div>
                      <Dialog open={isCreatingPrescription} onOpenChange={setIsCreatingPrescription}>
                        <DialogTrigger asChild>
                          <Button size="sm">
                            <Plus className="h-4 w-4 mr-2" />
                            New Prescription
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Create Prescription</DialogTitle>
                            <DialogDescription>Issue a new prescription for {patient.name}</DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label>Diagnosis</Label>
                              <Input
                                value={prescriptionData.diagnosis}
                                onChange={(e) => setPrescriptionData({ ...prescriptionData, diagnosis: e.target.value })}
                                placeholder="Enter diagnosis"
                              />
                            </div>
                            <div>
                              <Label>Medications</Label>
                              {prescriptionData.medications.map((med, idx) => (
                                <div key={idx} className="border rounded-lg p-4 mb-3">
                                  <div className="grid grid-cols-2 gap-3 mb-3">
                                    <div>
                                      <Label className="text-xs">Medicine Name</Label>
                                      <Input
                                        value={med.name}
                                        onChange={(e) => handleMedicationChange(idx, "name", e.target.value)}
                                        placeholder="e.g., Amoxicillin"
                                      />
                                    </div>
                                    <div>
                                      <Label className="text-xs">Dosage</Label>
                                      <Input
                                        value={med.dosage}
                                        onChange={(e) => handleMedicationChange(idx, "dosage", e.target.value)}
                                        placeholder="e.g., 500mg"
                                      />
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-3">
                                    <div>
                                      <Label className="text-xs">Frequency</Label>
                                      <Input
                                        value={med.frequency}
                                        onChange={(e) => handleMedicationChange(idx, "frequency", e.target.value)}
                                        placeholder="e.g., 3 times daily"
                                      />
                                    </div>
                                    <div>
                                      <Label className="text-xs">Duration</Label>
                                      <Input
                                        value={med.duration}
                                        onChange={(e) => handleMedicationChange(idx, "duration", e.target.value)}
                                        placeholder="e.g., 7 days"
                                      />
                                    </div>
                                  </div>
                                  {prescriptionData.medications.length > 1 && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleRemoveMedication(idx)}
                                      className="mt-2"
                                    >
                                      Remove
                                    </Button>
                                  )}
                                </div>
                              ))}
                              <Button variant="outline" size="sm" onClick={handleAddMedication} className="w-full">
                                <Plus className="h-4 w-4 mr-2" />
                                Add Medication
                              </Button>
                            </div>
                            <div>
                              <Label>Notes (Optional)</Label>
                              <Textarea
                                value={prescriptionData.notes}
                                onChange={(e) => setPrescriptionData({ ...prescriptionData, notes: e.target.value })}
                                placeholder="Additional instructions or notes"
                              />
                            </div>
                            <Button onClick={handleCreatePrescription} className="w-full">
                              Create Prescription
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {!prescriptions || prescriptions.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">No prescriptions</p>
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
          )}
        </motion.div>
      </div>
    </div>
  );
}