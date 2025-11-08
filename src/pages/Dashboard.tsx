import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { useAuth } from "@/hooks/use-auth";
import { useNavigate } from "react-router";
import { useEffect } from "react";
import { Loader2, LogOut } from "lucide-react";
import PatientDashboard from "@/components/PatientDashboard";
import DoctorDashboard from "@/components/DoctorDashboard";
import PharmacyDashboard from "@/components/PharmacyDashboard";
import Onboarding from "@/components/Onboarding";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { isLoading, isAuthenticated, user, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-10 w-10 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (!user.role) {
    return <Onboarding />;
  }

  return (
    <div className="min-h-screen">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-10 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src="/logo.svg" alt="Logo" className="h-10 w-10 cursor-pointer" onClick={() => navigate("/")} />
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Medical Records</h1>
          </div>
          <Button variant="ghost" size="default" onClick={() => signOut()}>
            <LogOut className="h-5 w-5 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      <div className="transform scale-[1.1] md:scale-[1.2] origin-top">
        {user.role === "patient" && <PatientDashboard />}
        {user.role === "doctor" && <DoctorDashboard />}
        {user.role === "pharmacy" && <PharmacyDashboard />}
      </div>
    </div>
  );
}