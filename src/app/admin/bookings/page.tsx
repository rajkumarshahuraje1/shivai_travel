
"use client";

import { useUser, useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { collectionGroup, doc } from "firebase/firestore";
import { Trash2, Phone, Calendar, Car, ArrowLeft, Search, Loader2, MapPin, CheckCircle2, UserCheck } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function AdminBookingsPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [filter, setFilter] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  
  const [confirmData, setConfirmData] = useState({
    driverName: "",
    driverPhone: "",
    vehicleNo: "",
    vehicleType: ""
  });

  const bookingsQuery = useMemoFirebase(() => {
    return collectionGroup(db, "bookings");
  }, [db]);

  const { data: allBookings, isLoading } = useCollection(bookingsQuery);

  useEffect(() => {
    if (!isUserLoading && !user) router.push("/admin/login");
  }, [user, isUserLoading, router]);

  const handleStatusUpdate = (booking: any, newStatus: string) => {
    if (newStatus === "Confirmed") {
      setSelectedBooking(booking);
      setConfirmData({
        driverName: "",
        driverPhone: "",
        vehicleNo: "",
        vehicleType: booking.vehicleType || ""
      });
      setIsConfirmOpen(true);
      return;
    }

    const bookingRef = doc(db, "users", booking.userId, "bookings", booking.id);
    updateDocumentNonBlocking(bookingRef, { bookingStatus: newStatus });
    toast({ 
      title: "Status Update Initiated", 
      description: `Request to set status to ${newStatus} sent to server.`,
    });
  };

  const submitConfirmation = () => {
    if (!selectedBooking) return;
    
    const bookingRef = doc(db, "users", selectedBooking.userId, "bookings", selectedBooking.id);
    updateDocumentNonBlocking(bookingRef, { 
      bookingStatus: "Confirmed",
      driverName: confirmData.driverName,
      driverPhone: confirmData.driverPhone,
      assignedVehicleNo: confirmData.vehicleNo,
      assignedVehicleType: confirmData.vehicleType
    });

    toast({ 
      title: "Trip Confirmed", 
      description: "Driver and vehicle details have been dispatched to the customer.",
      action: <CheckCircle2 className="h-4 w-4 text-green-500" />
    });
    
    setIsConfirmOpen(false);
  };

  const handleDelete = (bookingId: string, parentUserId: string) => {
    if (!confirm("Are you sure you want to permanently delete this booking record?")) return;
    const bookingRef = doc(db, "users", parentUserId, "bookings", bookingId);
    deleteDocumentNonBlocking(bookingRef);
    toast({ 
      title: "Deletion Initiated", 
      description: "The record is being removed from the terminal.",
      variant: "destructive"
    });
  };

  if (isUserLoading || !user) return null;

  const filteredBookings = allBookings?.filter(b => 
    b.name.toLowerCase().includes(filter.toLowerCase()) || 
    b.pickupLocation.toLowerCase().includes(filter.toLowerCase()) ||
    b.dropLocation.toLowerCase().includes(filter.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'Pending': return 'bg-orange-500/10 text-orange-600 border-orange-200';
      case 'Confirmed': return 'bg-green-500/10 text-green-600 border-green-200';
      case 'Completed': return 'bg-blue-500/10 text-blue-600 border-blue-200';
      default: return 'bg-slate-100 text-slate-600';
    }
  }

  const getGoogleMapsUrl = (location: string) => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-grow py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div>
              <Link href="/admin/dashboard" className="text-primary font-black uppercase text-xs tracking-widest flex items-center gap-1 mb-2 hover:underline">
                <ArrowLeft className="h-3 w-3" /> Back to Terminal
              </Link>
              <h1 className="text-5xl font-black italic uppercase tracking-tighter">Dispatch <span className="text-primary underline decoration-primary/20">Center</span></h1>
            </div>
            <Card className="border-none shadow-sm flex-grow max-w-md bg-white">
              <div className="relative p-2">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Filter bookings..." 
                  className="pl-12 h-12 border-none bg-transparent shadow-none font-bold" 
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
              </div>
            </Card>
          </div>

          <Card className="border-none shadow-xl overflow-hidden rounded-3xl bg-white">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-900 text-white hover:bg-slate-900">
                  <TableRow className="border-none hover:bg-transparent">
                    <TableHead className="text-white font-black uppercase tracking-widest text-[10px] h-14">Customer</TableHead>
                    <TableHead className="text-white font-black uppercase tracking-widest text-[10px] h-14">Route</TableHead>
                    <TableHead className="text-white font-black uppercase tracking-widest text-[10px] h-14">Schedule</TableHead>
                    <TableHead className="text-white font-black uppercase tracking-widest text-[10px] h-14">Status Control</TableHead>
                    <TableHead className="text-white font-black uppercase tracking-widest text-[10px] h-14 text-right pr-8">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-20">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mt-4">Retrieving Cloud Data...</p>
                      </TableCell>
                    </TableRow>
                  ) : filteredBookings && filteredBookings.length > 0 ? (
                    filteredBookings.map((booking) => (
                      <TableRow key={booking.id} className="hover:bg-slate-50/80 transition-colors border-slate-100 h-24">
                        <TableCell>
                          <div className="font-black italic tracking-tighter text-lg">{booking.name}</div>
                          <div className="text-xs text-muted-foreground font-bold flex items-center gap-1">
                            <Phone className="h-3 w-3" /> {booking.phone}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <a 
                              href={getGoogleMapsUrl(booking.pickupLocation)} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-sm font-bold hover:text-primary transition-colors"
                            >
                              <MapPin className="h-3 w-3 text-primary" /> <span className="underline underline-offset-4 decoration-primary/20">{booking.pickupLocation}</span>
                            </a>
                            <a 
                              href={getGoogleMapsUrl(booking.dropLocation)} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-sm font-bold hover:text-accent transition-colors"
                            >
                              <MapPin className="h-3 w-3 text-accent" /> <span className="underline underline-offset-4 decoration-accent/20">{booking.dropLocation}</span>
                            </a>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-sm font-black italic">
                              <Calendar className="h-3 w-3 text-primary" /> {booking.travelDate}
                            </div>
                            <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                              <Car className="h-3 w-3" /> {booking.vehicleType}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Badge className={cn("px-3 py-1 rounded-md font-black italic text-[10px] uppercase border", getStatusBadge(booking.bookingStatus))}>
                              {booking.bookingStatus}
                            </Badge>
                            <Select 
                              defaultValue={booking.bookingStatus} 
                              onValueChange={(val) => handleStatusUpdate(booking, val)}
                            >
                              <SelectTrigger className="w-10 h-10 p-0 flex justify-center border-none bg-slate-100 hover:bg-slate-200 transition-colors rounded-xl focus:ring-0">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="font-bold" position="popper" sideOffset={4}>
                                <SelectItem value="Pending">Pending</SelectItem>
                                <SelectItem value="Confirmed">Confirmed</SelectItem>
                                <SelectItem value="Completed">Completed</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </TableCell>
                        <TableCell className="text-right pr-8">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-12 w-12 rounded-2xl text-destructive hover:text-white hover:bg-destructive transition-all active:scale-90"
                            onClick={() => handleDelete(booking.id, booking.userId)}
                          >
                            <Trash2 className="h-5 w-5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-20 text-muted-foreground font-bold">
                        Zero bookings match your current filter.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      </main>

      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter">Confirm Trip</DialogTitle>
            <DialogDescription>Assign driver and vehicle details for this journey.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="driverName" className="text-right font-bold text-xs">Driver Name</Label>
              <Input 
                id="driverName" 
                className="col-span-3 h-10 font-bold" 
                value={confirmData.driverName}
                onChange={(e) => setConfirmData({...confirmData, driverName: e.target.value.replace(/[^a-zA-Z\s]/g, "")})}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="driverPhone" className="text-right font-bold text-xs">Phone</Label>
              <Input 
                id="driverPhone" 
                className="col-span-3 h-10 font-bold" 
                value={confirmData.driverPhone}
                onChange={(e) => setConfirmData({...confirmData, driverPhone: e.target.value.replace(/[^0-9+\-]/g, "")})}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="vehicleNo" className="text-right font-bold text-xs">Vehicle No</Label>
              <Input 
                id="vehicleNo" 
                placeholder="e.g. DL 01 AB 1234"
                className="col-span-3 h-10 font-bold" 
                value={confirmData.vehicleNo}
                onChange={(e) => setConfirmData({...confirmData, vehicleNo: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button className="w-full font-black uppercase italic h-12 bg-primary" onClick={submitConfirmation}>
              <UserCheck className="mr-2 h-5 w-5" /> Dispatch Trip Details
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
