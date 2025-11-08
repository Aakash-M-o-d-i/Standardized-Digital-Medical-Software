import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Loader2, IdCard, User, Calendar, Droplet, Link2, Phone, ContactRound } from "lucide-react";

export default function Register() {
  const { isLoading: authLoading, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const completeOnboarding = useMutation(api.onboarding.completeOnboarding);
  const linkPatientId = useMutation(api.patients.linkPatientId);

  const [newName, setNewName] = useState("");
  const [newDob, setNewDob] = useState("");
  const [newBlood, setNewBlood] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [existingId, setExistingId] = useState("");

  useEffect(() => {
    if (!authLoading && isAuthenticated && user && user.role === "patient" && user.patientId) {
      navigate("/dashboard");
    }
  }, [authLoading, isAuthenticated, user, navigate]);

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  const handleNewRegistration = async () => {
    try {
      if (!newName.trim()) {
        toast.error("Please enter your full name");
        return;
      }
      if (!/^\d{10}$/.test(contactNumber)) {
        toast.error("Enter a valid 10-digit contact number");
        return;
      }
      if (!/^\d{12}$/.test(aadhaar)) {
        toast.error("Enter a valid 12-digit Aadhaar number");
        return;
      }
      await completeOnboarding({
        role: "patient",
        name: newName.trim(),
        dateOfBirth: newDob || undefined,
        bloodGroup: newBlood || undefined,
        emergencyContact: contactNumber,
        aadhaarNumber: aadhaar,
      });
      toast.success("Registered successfully! Patient ID generated.");
      navigate("/dashboard");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to register");
    }
  };

  const handleLinkExisting = async () => {
    try {
      const pid = existingId.trim();
      if (!pid || !/^PAT[0-9A-Za-z]+$/.test(pid)) {
        toast.error("Enter a valid Patient ID (e.g., PAT123456789)");
        return;
      }
      await linkPatientId({ patientId: pid });
      toast.success("Patient ID linked successfully");
      navigate("/dashboard");
    } catch (e: any) {
      const msg = e?.message ?? "Failed to link Patient ID";
      if (typeof msg === "string" && msg.includes("already registered to another account")) {
        toast.error("This Patient ID is already linked to a different account. Please register as a new patient using Aadhaar verification.");
        return;
      }
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* <img src="/logo.svg" alt="Logo" className="h-8 w-8 cursor-pointer" onClick={() => navigate("/")} /> */}
            <span className="text-xl font-bold tracking-tight">Medical Records</span>
          </div>
          <Button variant="outline" onClick={() => navigate("/dashboard")}>Dashboard</Button>
        </div>
      </nav>

      <main className="px-8 py-16">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IdCard className="h-5 w-5 text-primary" />
                  New Patient Registration
                </CardTitle>
                <CardDescription>Generate a new permanent Patient ID</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Full Name</Label>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g., John Doe" />
                  </div>
                </div>
                <div>
                  <Label>Date of Birth</Label>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <Input type="date" value={newDob} onChange={(e) => setNewDob(e.target.value)} />
                  </div>
                </div>
                <div>
                  <Label>Blood Group (optional)</Label>
                  <div className="flex items-center gap-2">
                    <Droplet className="h-4 w-4 text-muted-foreground" />
                    <Input value={newBlood} onChange={(e) => setNewBlood(e.target.value)} placeholder="e.g., O+, A-, AB+" />
                  </div>
                </div>
                <div>
                  <Label>Contact Number</Label>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <Input
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value.replace(/\D/g, ""))}
                      placeholder="10-digit mobile number"
                      maxLength={10}
                    />
                  </div>
                </div>
                <div>
                  <Label>Aadhaar Number</Label>
                  <div className="flex items-center gap-2">
                    <IdCard className="h-4 w-4 text-muted-foreground" />
                    <Input
                      value={aadhaar}
                      onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, ""))}
                      placeholder="12-digit Aadhaar number"
                      maxLength={12}
                    />
                  </div>
                </div>
                <Button className="w-full" onClick={handleNewRegistration}>
                  Generate Patient ID & Continue
                </Button>
                <p className="text-xs text-muted-foreground">
                  Tip: You can also verify Aadhaar later from your Patient Dashboard to keep the same Patient ID permanently.
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link2 className="h-5 w-5 text-primary" />
                  Existing Patient
                </CardTitle>
                <CardDescription>Enter your existing Patient ID to access your records</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Patient ID</Label>
                  <Input
                    value={existingId}
                    onChange={(e) => setExistingId(e.target.value.trim())}
                    placeholder="e.g., PAT123456789"
                  />
                </div>
                <Button className="w-full" variant="secondary" onClick={handleLinkExisting}>
                  Link Patient ID & Continue
                </Button>
                <p className="text-xs text-muted-foreground">
                  For security, a Patient ID can only be used by the account that created it.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}