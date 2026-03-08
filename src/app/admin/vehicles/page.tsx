
"use client";

import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { collection, doc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { Car, Plus, Trash2, Edit3, ArrowLeft, Loader2, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";

export default function AdminVehiclesPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<any>(null);
  
  const vehiclesQuery = useMemoFirebase(() => collection(db, "vehicles"), [db]);
  const { data: vehicles, isLoading } = useCollection(vehiclesQuery);

  const [formData, setFormData] = useState({
    name: "",
    type: "Sedan",
    seats: "4",
    isAvailable: true,
  });

  useEffect(() => {
    if (!isUserLoading && !user) router.push("/admin/login");
  }, [user, isUserLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const vehicleId = editingVehicle?.id || doc(collection(db, "vehicles")).id;
    
    try {
      await setDoc(doc(db, "vehicles", vehicleId), {
        id: vehicleId,
        name: formData.name,
        type: formData.type,
        seats: Number(formData.seats),
        isAvailable: formData.isAvailable,
        updatedAt: serverTimestamp(),
      });
      
      toast({ title: editingVehicle ? "Vehicle Updated" : "Vehicle Added" });
      setIsDialogOpen(false);
      resetForm();
    } catch (error: any) {
      toast({ title: "Operation failed", description: error.message, variant: "destructive" });
    }
  };

  const resetForm = () => {
    setFormData({ name: "", type: "Sedan", seats: "4", isAvailable: true });
    setEditingVehicle(null);
  };

  const handleEdit = (vehicle: any) => {
    setEditingVehicle(vehicle);
    setFormData({
      name: vehicle.name,
      type: vehicle.type,
      seats: vehicle.seats.toString(),
      isAvailable: vehicle.isAvailable,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this vehicle from fleet?")) return;
    try {
      await deleteDoc(doc(db, "vehicles", id));
      toast({ title: "Vehicle removed" });
    } catch (error: any) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    }
  };

  if (isUserLoading || !user) return null;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-grow py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <Link href="/admin/dashboard">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="h-4 w-4" /> Back to Panel
              </Button>
            </Link>
            <h1 className="text-3xl font-black">Fleet Management</h1>
            <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if(!open) resetForm(); }}>
              <DialogTrigger asChild>
                <Button className="bg-accent hover:bg-accent/90 gap-2">
                  <Plus className="h-4 w-4" /> Add New Vehicle
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingVehicle ? "Edit Vehicle" : "Add New Vehicle"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label>Vehicle Name / Model</Label>
                    <Input 
                      placeholder="e.g. Toyota Innova Crysta" 
                      value={formData.name} 
                      onChange={(e) => setFormData({...formData, name: e.target.value})} 
                      required 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select value={formData.type} onValueChange={(val) => setFormData({...formData, type: val})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Sedan">Sedan</SelectItem>
                          <SelectItem value="SUV">SUV</SelectItem>
                          <SelectItem value="Tempo Traveller">Tempo Traveller</SelectItem>
                          <SelectItem value="Bus">Bus</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Seats</Label>
                      <Input 
                        type="number" 
                        value={formData.seats} 
                        onChange={(e) => setFormData({...formData, seats: e.target.value})} 
                        required 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={formData.isAvailable ? "yes" : "no"} onValueChange={(val) => setFormData({...formData, isAvailable: val === "yes"})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="yes">Available</SelectItem>
                        <SelectItem value="no">In Maintenance / Busy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <DialogFooter className="pt-4">
                    <Button type="submit" className="w-full font-bold bg-accent">
                      {editingVehicle ? "Update Vehicle" : "Save Vehicle"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="border-none shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-100">
                  <TableRow>
                    <TableHead>Vehicle Details</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Seats</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-10">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                      </TableCell>
                    </TableRow>
                  ) : vehicles && vehicles.length > 0 ? (
                    vehicles.map((v) => (
                      <TableRow key={v.id}>
                        <TableCell className="font-bold">{v.name}</TableCell>
                        <TableCell>{v.type}</TableCell>
                        <TableCell>{v.seats}</TableCell>
                        <TableCell>
                          {v.isAvailable ? (
                            <div className="flex items-center gap-1 text-green-600 font-bold text-xs uppercase">
                              <CheckCircle2 className="h-3 w-3" /> Available
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-red-400 font-bold text-xs uppercase">
                              <XCircle className="h-3 w-3" /> Unavailable
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleEdit(v)}>
                              <Edit3 className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(v.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                        No vehicles in fleet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
