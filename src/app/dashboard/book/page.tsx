
"use client";

import { useState, useEffect, Suspense } from "react";
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking } from "@/firebase";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { doc, collection, serverTimestamp } from "firebase/firestore";
import { Car, MapPin, Calendar, User, Phone, MessageCircle, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

function BookingForm() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const prefilledVehicle = searchParams.get("vehicle");
  const prefilledDestination = searchParams.get("destination");

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(db, "users", user.uid);
  }, [db, user?.uid]);

  const { data: userData } = useDoc(userDocRef);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    pickup: "",
    drop: prefilledDestination || "",
    date: "",
    vehicle: prefilledVehicle || "Innova Crysta",
  });

  useEffect(() => {
    if (!isUserLoading && !user) router.push("/login");
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (userData) {
      setFormData(prev => ({
        ...prev,
        name: userData.name || "",
        phone: userData.phone || "",
      }));
    }
  }, [userData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    if (e.target.id === "name") {
      value = value.replace(/[^a-zA-Z\s]/g, "");
    }
    if (e.target.id === "phone") {
      value = value.replace(/[^0-9+\-]/g, "");
    }
    setFormData({ ...formData, [e.target.id]: value });
  };

  const handleSelectChange = (value: string) => {
    setFormData({ ...formData, vehicle: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmitting(true);
    
    const bookingCollectionRef = collection(db, "users", user.uid, "bookings");
    const newBookingRef = doc(bookingCollectionRef);
    
    const bookingData = {
      id: newBookingRef.id,
      userId: user.uid,
      name: formData.name,
      phone: formData.phone,
      pickupLocation: formData.pickup,
      dropLocation: formData.drop,
      travelDate: formData.date,
      vehicleType: formData.vehicle,
      bookingStatus: "Pending",
      createdAt: serverTimestamp(),
    };

    setDocumentNonBlocking(newBookingRef, bookingData, { merge: true });

    toast({
      title: "Booking Requested",
      description: "Your trip has been recorded. Redirecting to your bookings...",
    });
    
    setTimeout(() => {
      router.push("/dashboard/bookings");
    }, 1500);
  };

  const handleWhatsApp = () => {
    const text = `New Booking Request from User Portal:%0A%0A*Name:* ${formData.name}%0A*Phone:* ${formData.phone}%0A*Pickup:* ${formData.pickup}%0A*Drop:* ${formData.drop}%0A*Date:* ${formData.date}%0A*Vehicle:* ${formData.vehicle}`;
    window.open(`https://wa.me/919307905613?text=${text}`, "_blank");
  };

  if (isUserLoading || !user) return null;

  return (
    <Card className="shadow-2xl border-primary/10 overflow-hidden">
      <CardHeader className="bg-primary text-primary-foreground p-8">
        <CardTitle className="text-2xl font-bold flex items-center gap-2">
          <Car className="h-7 w-7" /> Plan Your Trip
        </CardTitle>
        <CardDescription className="text-primary-foreground/90 font-medium">
          Complete the details below to request a ride.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2 font-semibold text-sm">
                <User className="h-4 w-4 text-primary" /> Full Name
              </Label>
              <Input id="name" placeholder="John Doe" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2 font-semibold text-sm">
                <Phone className="h-4 w-4 text-primary" /> Contact Number
              </Label>
              <Input id="phone" placeholder="+91 00000-00000" value={formData.phone} onChange={handleChange} required />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="pickup" className="flex items-center gap-2 font-semibold text-sm">
                <MapPin className="h-4 w-4 text-primary" /> Pickup Location
              </Label>
              <Input id="pickup" placeholder="Home, Hotel or Airport" value={formData.pickup} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="drop" className="flex items-center gap-2 font-semibold text-sm">
                <MapPin className="h-4 w-4 text-primary" /> Destination
              </Label>
              <Input id="drop" placeholder="City or Landmark" value={formData.drop} onChange={handleChange} required />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="date" className="flex items-center gap-2 font-semibold text-sm">
                <Calendar className="h-4 w-4 text-primary" /> Travel Date
              </Label>
              <Input id="date" type="date" value={formData.date} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="vehicle" className="flex items-center gap-2 font-semibold text-sm">
                <Car className="h-4 w-4 text-primary" /> Vehicle Preference
              </Label>
              <Select onValueChange={handleSelectChange} value={formData.vehicle}>
                <SelectTrigger>
                  <SelectValue placeholder="Select vehicle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Swift Dzire / Etios">Swift Dzire / Etios (Sedan)</SelectItem>
                  <SelectItem value="Innova Crysta">Innova Crysta (Premium SUV)</SelectItem>
                  <SelectItem value="Toyota Fortuner">Toyota Fortuner (Luxury SUV)</SelectItem>
                  <SelectItem value="Maruti Ertiga">Maruti Ertiga (Budget MUV)</SelectItem>
                  <SelectItem value="Tempo Traveller">Tempo Traveller (Group Coach)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:row gap-4">
            <Button type="submit" className="w-full py-7 text-lg font-bold rounded-xl shadow-lg" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Confirm Booking Request"}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              className="w-full py-7 text-lg font-bold rounded-xl border-green-600 text-green-600 hover:bg-green-50"
              onClick={handleWhatsApp}
            >
              <MessageCircle className="mr-2 h-5 w-5" /> Quick Book via WhatsApp
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default function BookTripPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-grow bg-secondary/20 py-12">
        <div className="container mx-auto px-4 max-w-3xl">
          <Link href="/dashboard">
            <Button variant="ghost" className="mb-6 gap-2">
              <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Button>
          </Link>
          <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin mx-auto" />}>
            <BookingForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
