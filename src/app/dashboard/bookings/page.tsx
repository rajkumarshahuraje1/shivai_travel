
"use client";

import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { collection, query, orderBy } from "firebase/firestore";
import { MapPin, Calendar, Car, Clock, ArrowLeft, History, UserCheck, PhoneCall } from "lucide-react";
import Link from "next/link";

export default function MyBookingsPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const bookingsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(db, "users", user.uid, "bookings"),
      orderBy("createdAt", "desc")
    );
  }, [user, db]);

  const { data: bookings, isLoading } = useCollection(bookingsQuery);

  useEffect(() => {
    if (!isUserLoading && !user) router.push("/login");
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Confirmed": return "bg-green-100 text-green-800 border-green-200";
      case "Completed": return "bg-blue-100 text-blue-800 border-blue-200";
      case "Pending": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getGoogleMapsUrl = (location: string) => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-grow bg-secondary/20 py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
            </Link>
            <div className="text-right md:text-left">
              <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2 md:justify-start justify-end">
                <History className="h-7 w-7 text-primary" /> My Bookings
              </h1>
              <p className="text-muted-foreground">Check the status of your travel requests.</p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : bookings && bookings.length > 0 ? (
            <div className="space-y-6">
              {bookings.map((booking) => (
                <Card key={booking.id} className="overflow-hidden shadow-md border-none group transition-all hover:shadow-xl">
                  <div className="p-6 md:p-8 flex flex-col gap-6">
                    <div className="flex-grow space-y-4">
                      <div className="flex items-center justify-between mb-2">
                        <Badge className={getStatusColor(booking.bookingStatus)}>
                          {booking.bookingStatus}
                        </Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" /> 
                          {booking.createdAt?.toDate ? booking.createdAt.toDate().toLocaleDateString() : 'Just now'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Pickup</p>
                          <a 
                            href={getGoogleMapsUrl(booking.pickupLocation)} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="font-semibold flex items-center gap-2 hover:text-primary transition-colors text-sm"
                          >
                            <MapPin className="h-4 w-4 text-primary shrink-0" /> <span className="underline underline-offset-4 decoration-primary/30">{booking.pickupLocation}</span>
                          </a>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Destination</p>
                          <a 
                            href={getGoogleMapsUrl(booking.dropLocation)} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="font-semibold flex items-center gap-2 hover:text-accent transition-colors text-sm"
                          >
                            <MapPin className="h-4 w-4 text-accent shrink-0" /> <span className="underline underline-offset-4 decoration-accent/30">{booking.dropLocation}</span>
                          </a>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Travel Date</p>
                          <p className="font-semibold flex items-center gap-2 text-sm"><Calendar className="h-4 w-4 text-primary shrink-0" /> {booking.travelDate}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Vehicle</p>
                          <p className="font-semibold flex items-center gap-2 text-sm"><Car className="h-4 w-4 text-primary shrink-0" /> {booking.vehicleType}</p>
                        </div>
                      </div>
                    </div>

                    {booking.bookingStatus === 'Confirmed' && (booking.driverName || booking.assignedVehicleNo) && (
                      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 mt-4">
                        <h4 className="text-primary font-black uppercase text-xs tracking-widest mb-4 flex items-center gap-2">
                          <UserCheck className="h-4 w-4" /> Assigned Trip Details
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase">Driver Name</p>
                            <p className="font-black italic text-lg">{booking.driverName || 'TBA'}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase">Vehicle Number</p>
                            <p className="font-black italic text-lg">{booking.assignedVehicleNo || 'TBA'}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase">Contact</p>
                            {booking.driverPhone ? (
                              <a href={`tel:${booking.driverPhone}`} className="flex items-center gap-2 text-primary font-black italic text-lg hover:underline">
                                <PhoneCall className="h-4 w-4" /> {booking.driverPhone}
                              </a>
                            ) : (
                              <p className="font-black italic text-lg">TBA</p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {booking.bookingStatus === 'Pending' && (
                      <div className="flex md:flex-row justify-end gap-2 border-t pt-4">
                        <a href="tel:9307905613" className="w-full sm:w-auto">
                          <Button size="sm" className="w-full bg-accent hover:bg-accent/90">Call Support</Button>
                        </a>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center p-12 bg-white">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <History className="h-8 w-8 text-muted-foreground" />
              </div>
              <CardTitle className="mb-2">No bookings found</CardTitle>
              <CardDescription className="mb-6">You haven&apos;t requested any trips yet.</CardDescription>
              <Link href="/dashboard/book">
                <Button className="font-bold">Book Your First Ride</Button>
              </Link>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
