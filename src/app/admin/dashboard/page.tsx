"use client";

import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  Car, 
  MapPin, 
  ListChecks, 
  UserCheck, 
  TrendingUp, 
  LayoutDashboard,
  ArrowRight,
  ShieldAlert,
  Loader2,
  Clock,
  Activity
} from "lucide-react";
import { collection, doc } from "firebase/firestore";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function AdminDashboardPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const adminDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(db, "roles_admin", user.uid);
  }, [db, user?.uid]);

  const { data: adminRole, isLoading: isAdminChecking } = useDoc(adminDocRef);

  useEffect(() => {
    if (isUserLoading || isAdminChecking) return;
    if (!user) {
      router.push("/admin/login");
    } else if (!adminRole) {
      router.push("/");
    }
  }, [user, isUserLoading, adminRole, isAdminChecking, router]);

  const usersCollectionRef = useMemoFirebase(() => collection(db, "users"), [db]);
  const vehiclesCollectionRef = useMemoFirebase(() => collection(db, "vehicles"), [db]);
  const driversCollectionRef = useMemoFirebase(() => collection(db, "drivers"), [db]);

  const { data: usersData } = useCollection(usersCollectionRef);
  const { data: vehiclesData } = useCollection(vehiclesCollectionRef);
  const { data: driversData } = useCollection(driversCollectionRef);
  
  if (isUserLoading || isAdminChecking || !user || !adminRole) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 font-black uppercase tracking-widest text-slate-400">Syncing Terminal...</p>
      </div>
    );
  }

  const stats = [
    { label: "Active Customers", value: usersData?.length || 0, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Fleet Readiness", value: vehiclesData?.length || 0, icon: Car, color: "text-primary", bg: "bg-primary/10" },
    { label: "Staff On-Duty", value: driversData?.length || 0, icon: UserCheck, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "Live Requests", value: "8", icon: Activity, color: "text-accent", bg: "bg-accent/10" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-grow py-12">
        <div className="container mx-auto px-4">
          <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-primary/20 text-primary border-primary/20 hover:bg-primary/30 rounded-md">ADMIN PORTAL</Badge>
                <div className="flex items-center gap-1 text-xs text-muted-foreground font-black uppercase tracking-widest">
                  <Clock className="h-3 w-3" /> System Live
                </div>
              </div>
              <h1 className="text-5xl font-black tracking-tighter italic uppercase flex items-center gap-3">
                Operations <span className="text-primary underline decoration-primary/20">Dashboard</span>
              </h1>
            </div>
            <div className="flex gap-3">
              <Link href="/admin/bookings">
                <Button className="bg-slate-900 hover:bg-slate-800 text-white h-12 px-8 font-black uppercase tracking-tighter">
                  Dispatch Center
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {stats.map((stat) => (
              <Card key={stat.label} className="border-none shadow-sm group hover:shadow-xl transition-all duration-300 bg-white">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em] mb-1">{stat.label}</p>
                      <h3 className="text-4xl font-black tracking-tighter italic">{stat.value}</h3>
                    </div>
                    <div className={cn("p-4 rounded-2xl transition-transform group-hover:scale-110 duration-300", stat.bg, stat.color)}>
                      <stat.icon className="h-8 w-8" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 shadow-sm border-none bg-white">
              <CardHeader className="p-8 pb-0">
                <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-2">
                  <ShieldAlert className="h-6 w-6 text-primary" /> System Controls
                </CardTitle>
                <CardDescription className="text-base">Unified access to core Shivai Travels databases.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AdminLinkButton href="/admin/bookings" icon={ListChecks} label="Booking Queue" desc="Manage incoming trip requests" />
                <AdminLinkButton href="/admin/vehicles" icon={Car} label="Fleet Registry" desc="Update vehicle status & info" />
                <AdminLinkButton href="/admin/drivers" icon={UserCheck} label="Staff Directory" desc="Manage active driver list" />
                <AdminLinkButton href="/admin/users" icon={Users} label="Client Base" desc="View registered passengers" />
              </CardContent>
            </Card>

            <Card className="shadow-sm border-none bg-primary text-white overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-700">
                <TrendingUp size={240} />
              </div>
              <CardHeader className="p-8">
                <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Business Pulse</CardTitle>
                <CardDescription className="text-white/80 font-medium">Real-time growth analytics.</CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <div className="space-y-6 relative z-10">
                  <div className="flex justify-between items-end border-b border-white/20 pb-4">
                    <span className="text-sm font-bold uppercase tracking-widest opacity-80">Daily Revenue</span>
                    <span className="font-black text-3xl tracking-tighter">₹ 18.5K</span>
                  </div>
                  <div className="flex justify-between items-end border-b border-white/20 pb-4">
                    <span className="text-sm font-bold uppercase tracking-widest opacity-80">Success Rate</span>
                    <span className="font-black text-3xl tracking-tighter">99.4%</span>
                  </div>
                  <div className="flex justify-between items-end border-b border-white/20 pb-4">
                    <span className="text-sm font-bold uppercase tracking-widest opacity-80">Peak Hour</span>
                    <span className="font-black text-3xl tracking-tighter">11:00 AM</span>
                  </div>
                  <Button variant="secondary" className="w-full h-14 font-black uppercase tracking-widest bg-white text-primary hover:bg-slate-100 mt-4 shadow-lg active:scale-95 transition-all">
                    Generate Report <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function AdminLinkButton({ href, icon: Icon, label, desc }: { href: string; icon: any; label: string; desc: string }) {
  return (
    <Link href={href} className="block group">
      <div className="flex items-center gap-4 p-5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-primary/20 hover:shadow-lg transition-all duration-300">
        <div className="p-3 rounded-xl bg-white shadow-sm text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <h4 className="font-black uppercase tracking-tighter text-slate-900">{label}</h4>
          <p className="text-xs text-muted-foreground font-medium">{desc}</p>
        </div>
      </div>
    </Link>
  );
}

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.15em] border rounded", className)}>
      {children}
    </span>
  );
}
