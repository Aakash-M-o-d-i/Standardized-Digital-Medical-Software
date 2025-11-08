import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useNavigate } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FileText, Shield, Users, Activity, ArrowRight, CheckCircle, Lock, Cloud, Database, Smartphone, ShieldCheck, FileSearch, Sparkles, ClipboardList } from "lucide-react";

export default function Landing() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/20 via-background to-accent/10">
      <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* <img src="/logo.svg" alt="Logo" className="h-8 w-8" /> */}
            <span className="text-xl font-bold tracking-tight">Medical Records</span>
          </div>
          <div className="flex items-center gap-4">
            {!isLoading && (
              <Button onClick={() => navigate(isAuthenticated ? "/dashboard" : "/auth")}>
                {isAuthenticated ? "Dashboard" : "Get Started"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </nav>

      <main>
        <section className="relative py-32 px-8 overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-3xl mx-auto mb-16"
            >
              <h1 className="text-5xl font-bold tracking-tight mb-6">
                Standardized Digital Medical Software
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                A unified platform for patients, doctors, and pharmacies to manage medical records securely and efficiently
              </p>
              <Button size="lg" onClick={() => navigate(isAuthenticated ? "/dashboard" : "/auth")}>
                {isAuthenticated ? "Go to Dashboard" : "Get Started"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-32"
            >
              <Card>
                <CardContent className="p-8">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">For Patients</h3>
                  <p className="text-muted-foreground">
                    Access and manage your complete medical history in one secure location
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-8">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <Activity className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">For Doctors</h3>
                  <p className="text-muted-foreground">
                    Search patient records and issue prescriptions with ease
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-8">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">For Pharmacies</h3>
                  <p className="text-muted-foreground">
                    Verify and dispense prescriptions securely and accurately
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        <section className="py-32 px-8 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl font-bold tracking-tight mb-4">Key Features</h2>
              <p className="text-xl text-muted-foreground">
                Everything you need for modern healthcare management
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                {
                  icon: Shield,
                  title: "Secure & Private",
                  description: "Your medical data is encrypted and protected with industry-standard security",
                },
                {
                  icon: FileText,
                  title: "Unified Records",
                  description: "Single source of truth for all patient medical information",
                },
                {
                  icon: CheckCircle,
                  title: "Real-time Updates",
                  description: "Instant synchronization across all healthcare providers",
                },
                {
                  icon: Users,
                  title: "Role-based Access",
                  description: "Appropriate access levels for patients, doctors, and pharmacies",
                },
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Card>
                    <CardContent className="p-8">
                      <div className="flex items-start gap-4">
                        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <feature.icon className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                          <p className="text-muted-foreground">{feature.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 px-8">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-4 gap-6"
            >
              {[
                { label: "Patients", value: "25k+", sub: "records managed" },
                { label: "Providers", value: "600+", sub: "clinics & doctors" },
                { label: "Prescriptions", value: "120k+", sub: "issued securely" },
                { label: "Uptime", value: "99.9%", sub: "reliability" },
              ].map((s, i) => (
                <Card key={i}>
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold">{s.value}</div>
                    <p className="text-sm text-muted-foreground">{s.label}</p>
                    <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
                  </CardContent>
                </Card>
              ))}
            </motion.div>
          </div>
        </section>

        <section id="how-it-works" className="py-24 px-8 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="text-center mb-14"
            >
              <h2 className="text-4xl font-bold tracking-tight mb-3">How it works</h2>
              <p className="text-lg text-muted-foreground">Simple steps to get started quickly</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                {
                  title: "Sign In",
                  desc: "Start instantly with anonymous sign‑in.",
                  Icon: Sparkles,
                },
                {
                  title: "Choose Role",
                  desc: "Patient, Doctor, or Pharmacy.",
                  Icon: Users,
                },
                {
                  title: "Register/Link",
                  desc: "Register via Aadhaar or link your Patient ID.",
                  Icon: FileSearch,
                },
                {
                  title: "Manage Records",
                  desc: "Upload reports, issue & dispense prescriptions.",
                  Icon: ClipboardList,
                },
              ].map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: i * 0.05 }}
                  viewport={{ once: true }}
                >
                  <Card className="h-full">
                    <CardHeader className="pb-3">
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                        <step.Icon className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle className="text-lg">{`${i + 1}. ${step.title}`}</CardTitle>
                      <CardDescription>{step.desc}</CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 px-8">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="text-center mb-14"
            >
              <h2 className="text-4xl font-bold tracking-tight mb-3">Security & Compliance</h2>
              <p className="text-lg text-muted-foreground">
                Built with privacy by default and best‑practice safeguards
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: "Data Encryption",
                  desc: "All data is encrypted in transit and at rest.",
                  Icon: Lock,
                },
                {
                  title: "Role‑based Access",
                  desc: "Patients, doctors, and pharmacies see only what they need.",
                  Icon: ShieldCheck,
                },
                {
                  title: "Cloud Reliability",
                  desc: "Redundant storage and real‑time synchronization.",
                  Icon: Cloud,
                },
                {
                  title: "Audit Trails",
                  desc: "Track access and changes to patient data.",
                  Icon: Database,
                },
                {
                  title: "Mobile Friendly",
                  desc: "Optimized for phones, tablets, and desktops.",
                  Icon: Smartphone,
                },
                {
                  title: "Privacy‑first",
                  desc: "We minimize data and never expose sensitive info.",
                  Icon: Shield,
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.04 }}
                  viewport={{ once: true }}
                >
                  <Card className="h-full">
                    <CardHeader className="pb-3">
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                        <item.Icon className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle className="text-lg">{item.title}</CardTitle>
                      <CardDescription>{item.desc}</CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 px-8 bg-muted/30">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="text-center mb-10"
            >
              <h2 className="text-4xl font-bold tracking-tight mb-3">Frequently Asked Questions</h2>
              <p className="text-lg text-muted-foreground">Quick answers to common questions</p>
            </motion.div>

            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>How do patients sign in?</AccordionTrigger>
                <AccordionContent>
                  Use the "Get Started" button to sign in anonymously, then enter your Patient ID or register with Aadhaar to get a permanent ID.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>Is my data private?</AccordionTrigger>
                <AccordionContent>
                  Yes. Data is encrypted and access is restricted by role. Only the right people see the right information.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger>Can I upload reports and prescriptions?</AccordionTrigger>
                <AccordionContent>
                  Patients can upload medical reports; doctors can issue prescriptions; pharmacies can securely dispense them.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </section>

        <section className="py-32 px-8">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl font-bold tracking-tight mb-6">
                Ready to modernize your medical records?
              </h2>
              <p className="text-xl text-muted-foreground mb-8">
                Join thousands of healthcare providers and patients using our platform
              </p>
              <Button size="lg" onClick={() => navigate(isAuthenticated ? "/dashboard" : "/auth")}>
                {isAuthenticated ? "Go to Dashboard" : "Get Started Today"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="border-t py-12 px-8">
        <div className="max-w-7xl mx-auto text-center text-muted-foreground">
          <p>© 2024 Medical Records Management System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}