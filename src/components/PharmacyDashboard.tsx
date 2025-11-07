import { api } from "@/convex/_generated/api";
import { useQuery, useMutation } from "convex/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, User, Calendar, Droplet, AlertCircle, Loader2, CheckCircle, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import type { Id } from "@/convex/_generated/dataModel";

export default function PharmacyDashboard() {
  const user = useQuery(api.users.currentUser);
  const [searchPatientId, setSearchPatientId] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const patient = useQuery(
    api.patients.getPatientByPatientId,
    selectedPatientId ? { patientId: selectedPatientId } : "skip"
  );
  const prescriptions = useQuery(
    api.prescriptions.getPatientPrescriptions,
    selectedPatientId ? { patientId: selectedPatientId } : "skip"
  );
  const updateStatus = useMutation(api.prescriptions.updatePrescriptionStatus);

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

  const handleUpdateStatus = async (prescriptionId: Id<"prescriptions">, status: "dispensed" | "cancelled") => {
    try {
      await updateStatus({ prescriptionId, status });
      toast.success(`Prescription ${status} successfully`);
    } catch (error) {
      toast.error("Failed to update prescription status");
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
            <h1 className="text-3xl font-bold tracking-tight">Pharmacy Dashboard</h1>
            <p className="text-muted-foreground mt-1">Verify and dispense prescriptions</p>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Search Patient</CardTitle>
              <CardDescription>Enter patient ID to view prescriptions</CardDescription>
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

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Prescriptions</CardTitle>
                  <CardDescription>Verify and update prescription status</CardDescription>
                </CardHeader>
                <CardContent>
                  {!prescriptions || prescriptions.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No prescriptions found</p>
                  ) : (
                    <div className="space-y-4">
                      {prescriptions.map((prescription) => (
                        <div key={prescription._id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="font-medium">Dr. {prescription.doctorName}</h4>
                              <p className="text-sm text-muted-foreground">{prescription.issuedDate}</p>
                            </div>
                            <Badge variant={prescription.status === "dispensed" ? "default" : prescription.status === "cancelled" ? "destructive" : "secondary"}>
                              {prescription.status}
                            </Badge>
                          </div>
                          <div className="space-y-2 mb-4">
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
                          {prescription.status === "pending" && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleUpdateStatus(prescription._id, "dispensed")}
                                className="flex-1"
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Mark as Dispensed
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleUpdateStatus(prescription._id, "cancelled")}
                                className="flex-1"
                              >
                                <XCircle className="h-4 w-4 mr-2" />
                                Cancel
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
