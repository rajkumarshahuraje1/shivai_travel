
"use client";

import { useUser, useAuth, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car, ListChecks, User, LogOut, ChevronRight, MapPin } from "lucide-react";
import { doc } from "firebase/firestore";
import Link from "next/link";
import { signOut } from "firebase/auth";

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();
  
  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(db, "users", user.uid);
  }, [user, db]);

  const { data: userData, isLoading: isProfileLoading } = useDoc(userDocRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login");
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || isProfileLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-grow bg-secondary/20 py-12">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                Welcome, {userData?.name || user.email}!
              </h1>
              <p className="text-muted-foreground">Manage your trips and account details from here.</p>
            </div>
            <Button variant="outline" onClick={handleLogout} className="w-fit flex items-center gap-2">
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="hover:shadow-xl transition-all cursor-pointer group">
              <Link href="/dashboard/book">
                <CardHeader className="pb-2">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-2 group-hover:scale-110 transition-transform">
                    <Car className="h-6 w-6" />
                  </div>
                  <CardTitle>Book a Trip</CardTitle>
                  <CardDescription>Rent a car for local or outstation travel.</CardDescription>
                </CardHeader>
                <CardContent className="flex justify-between items-center text-primary font-bold">
                  Start New Booking <ChevronRight className="h-4 w-4" />
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-xl transition-all cursor-pointer group">
              <Link href="/dashboard/bookings">
                <CardHeader className="pb-2">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-2 group-hover:scale-110 transition-transform">
                    <ListChecks className="h-6 w-6" />
                  </div>
                  <CardTitle>My Bookings</CardTitle>
                  <CardDescription>View status and history of your travel requests.</CardDescription>
                </CardHeader>
                <CardContent className="flex justify-between items-center text-primary font-bold">
                  View History <ChevronRight className="h-4 w-4" />
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-xl transition-all cursor-pointer group">
              <Link href="/dashboard/profile">
                <CardHeader className="pb-2">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-2 group-hover:scale-110 transition-transform">
                    <User className="h-6 w-6" />
                  </div>
                  <CardTitle>Profile Settings</CardTitle>
                  <CardDescription>Update your personal info and phone number.</CardDescription>
                </CardHeader>
                <CardContent className="flex justify-between items-center text-primary font-bold">
                  Edit Profile <ChevronRight className="h-4 w-4" />
                </CardContent>
              </Link>
            </Card>
          </div>

          <div className="mt-12">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" /> Popular This Season
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {['Manali', 'Goa', 'Jaipur', 'Varanasi'].map((dest) => (
                <div key={dest} className="p-4 bg-white rounded-xl shadow-sm border flex items-center justify-between">
                  <span className="font-semibold">{dest}</span>
                  <Link href={`/dashboard/book?destination=${encodeURIComponent(dest)}`}>
                    <Button variant="ghost" size="sm" className="text-primary hover:text-primary">Book Now</Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
