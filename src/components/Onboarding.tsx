import { api } from "@/convex/_generated/api";
import { useMutation } from "convex/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { User, Stethoscope, Building2 } from "lucide-react";
import { useNavigate } from "react-router";

export default function Onboarding() {
  const completeOnboarding = useMutation(api.onboarding.completeOnboarding);
  const linkExistingPatientId = useMutation(api.patients.linkPatientId);
  const updatePatientProfile = useMutation(api.patients.updatePatientProfile);
  const [role, setRole] = useState<"patient" | "doctor" | "pharmacy" | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    specialization: "",
    licenseNumber: "",
    pharmacyName: "",
    pharmacyLicense: "",
    dateOfBirth: "",
    bloodGroup: "",
  });
  const [existingPatientId, setExistingPatientId] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!role || !formData.name) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      await completeOnboarding({
        role,
        name: formData.name,
        ...(role === "doctor" && {
          specialization: formData.specialization,
          licenseNumber: formData.licenseNumber,
        }),
        ...(role === "pharmacy" && {
          pharmacyName: formData.pharmacyName,
          pharmacyLicense: formData.pharmacyLicense,
        }),
        ...(role === "patient" && {
          dateOfBirth: formData.dateOfBirth,
          bloodGroup: formData.bloodGroup,
        }),
      });
      toast.success("Profile setup complete!");
    } catch (error) {
      toast.error("Failed to complete setup");
    }
  };

  const handleLinkExisting = async () => {
    try {
      const pid = existingPatientId.trim();
      if (!pid || !/^PAT[0-9A-Za-z]+$/.test(pid)) {
        toast.error("Enter a valid Patient ID (e.g., PAT123456789)");
        return;
      }
      // Enforce required fields for patient login
      if (!formData.name.trim() || !formData.dateOfBirth) {
        toast.error("Full Name and Date of Birth are required to continue");
        return;
      }
      await linkExistingPatientId({ patientId: pid });
      // Save profile basics alongside linking
      await updatePatientProfile({
        name: formData.name.trim(),
        dateOfBirth: formData.dateOfBirth,
        ...(formData.bloodGroup ? { bloodGroup: formData.bloodGroup } : {}),
      });
      toast.success("Patient ID linked and profile updated");
      // Dashboard will auto-switch once the user doc updates
    } catch (e: any) {
      const msg = e?.message ?? "Failed to link Patient ID";
      // Provide a clearer path if the ID is already linked elsewhere
      if (typeof msg === "string" && msg.includes("already registered to another account")) {
        toast.error("This Patient ID is already linked to a different account. Please register as a new patient using Aadhaar verification.");
        return;
      }
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome to Medical Records</CardTitle>
            <CardDescription>Complete your profile to get started</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!role ? (
              <div className="space-y-4">
                <Label>Select your role</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card
                    className="cursor-pointer hover:border-primary transition-colors"
                    onClick={() => setRole("patient")}
                  >
                    <CardContent className="flex flex-col items-center justify-center p-6">
                      <User className="h-12 w-12 mb-3 text-primary" />
                      <h3 className="font-medium">Patient</h3>
                      <p className="text-sm text-muted-foreground text-center mt-1">
                        Access your medical records
                      </p>
                    </CardContent>
                  </Card>
                  <Card
                    className="cursor-pointer hover:border-primary transition-colors"
                    onClick={() => setRole("doctor")}
                  >
                    <CardContent className="flex flex-col items-center justify-center p-6">
                      <Stethoscope className="h-12 w-12 mb-3 text-primary" />
                      <h3 className="font-medium">Doctor</h3>
                      <p className="text-sm text-muted-foreground text-center mt-1">
                        Manage patient records
                      </p>
                    </CardContent>
                  </Card>
                  <Card
                    className="cursor-pointer hover:border-primary transition-colors"
                    onClick={() => setRole("pharmacy")}
                  >
                    <CardContent className="flex flex-col items-center justify-center p-6">
                      <Building2 className="h-12 w-12 mb-3 text-primary" />
                      <h3 className="font-medium">Pharmacy</h3>
                      <p className="text-sm text-muted-foreground text-center mt-1">
                        Verify prescriptions
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium">
                    {role === "patient" && "Patient Information"}
                    {role === "doctor" && "Doctor Information"}
                    {role === "pharmacy" && "Pharmacy Information"}
                  </h3>
                  <Button variant="ghost" size="sm" onClick={() => setRole(null)}>
                    Change Role
                  </Button>
                </div>

                <div>
                  <Label>Full Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter your full name"
                  />
                </div>

                {role === "patient" && (
                  <>
                    <div>
                      <Label>Date of Birth</Label>
                      <Input
                        type="date"
                        value={formData.dateOfBirth}
                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Blood Group</Label>
                      <Select
                        value={formData.bloodGroup}
                        onValueChange={(value) => setFormData({ ...formData, bloodGroup: value })}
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

                    <div className="mt-4 border rounded-md p-3">
                      <Label>Have an existing Patient ID? (Required to continue)</Label>
                      <div className="flex gap-2 mt-2">
                        <Input
                          value={existingPatientId}
                          onChange={(e) => setExistingPatientId(e.target.value.trim())}
                          placeholder="e.g., PAT123456789"
                        />
                        <Button variant="secondary" onClick={handleLinkExisting}>
                          Link & Continue
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Full Name and Date of Birth are required. We'll link your Patient ID and take you to your dashboard.
                      </p>
                    </div>

                    <div className="mt-4 border rounded-md p-3 bg-muted/30">
                      <p className="text-sm font-medium">Don't have a Patient ID?</p>
                      <Button className="mt-2 w-full" onClick={() => navigate("/register")}>
                        Register New Patient (Aadhaar verification)
                      </Button>
                      <p className="text-xs text-muted-foreground mt-1">
                        Registration will collect your name, contact number, and Aadhaar number to generate a permanent Patient ID.
                      </p>
                    </div>
                  </>
                )}

                {role === "doctor" && (
                  <>
                    <div>
                      <Label>Specialization</Label>
                      <Input
                        value={formData.specialization}
                        onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                        placeholder="e.g., Cardiology"
                      />
                    </div>
                    <div>
                      <Label>License Number</Label>
                      <Input
                        value={formData.licenseNumber}
                        onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                        placeholder="Enter your medical license number"
                      />
                    </div>
                  </>
                )}

                {role === "pharmacy" && (
                  <>
                    <div>
                      <Label>Pharmacy Name</Label>
                      <Input
                        value={formData.pharmacyName}
                        onChange={(e) => setFormData({ ...formData, pharmacyName: e.target.value })}
                        placeholder="Enter pharmacy name"
                      />
                    </div>
                    <div>
                      <Label>Pharmacy License</Label>
                      <Input
                        value={formData.pharmacyLicense}
                        onChange={(e) => setFormData({ ...formData, pharmacyLicense: e.target.value })}
                        placeholder="Enter pharmacy license number"
                      />
                    </div>
                  </>
                )}

                {role !== "patient" && (
                  <Button onClick={handleSubmit} className="w-full">
                    Complete Setup
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}