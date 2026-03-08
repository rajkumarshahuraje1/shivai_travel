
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
import { UserCheck, Plus, Trash2, Edit3, ArrowLeft, Loader2, Phone, Car } from "lucide-react";
import Link from "next/link";

export default function AdminDriversPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<any>(null);
  
  const driversQuery = useMemoFirebase(() => collection(db, "drivers"), [db]);
  const vehiclesQuery = useMemoFirebase(() => collection(db, "vehicles"), [db]);
  
  const { data: drivers, isLoading } = useCollection(driversQuery);
  const { data: vehicles } = useCollection(vehiclesQuery);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    assignedVehicleId: "none",
  });

  useEffect(() => {
    if (!isUserLoading && !user) router.push("/admin/login");
  }, [user, isUserLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const driverId = editingDriver?.id || doc(collection(db, "drivers")).id;
    
    try {
      await setDoc(doc(db, "drivers", driverId), {
        id: driverId,
        name: formData.name,
        phone: formData.phone,
        assignedVehicleId: formData.assignedVehicleId === "none" ? null : formData.assignedVehicleId,
        updatedAt: serverTimestamp(),
      });
      
      toast({ title: editingDriver ? "Driver Updated" : "Driver Added" });
      setIsDialogOpen(false);
      resetForm();
    } catch (error: any) {
      toast({ title: "Operation failed", description: error.message, variant: "destructive" });
    }
  };

  const resetForm = () => {
    setFormData({ name: "", phone: "", assignedVehicleId: "none" });
    setEditingDriver(null);
  };

  const handleEdit = (driver: any) => {
    setEditingDriver(driver);
    setFormData({
      name: driver.name,
      phone: driver.phone,
      assignedVehicleId: driver.assignedVehicleId || "none",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this driver from registry?")) return;
    try {
      await deleteDoc(doc(db, "drivers", id));
      toast({ title: "Driver removed" });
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
            <h1 className="text-3xl font-black">Driver Registry</h1>
            <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if(!open) resetForm(); }}>
              <DialogTrigger asChild>
                <Button className="bg-accent hover:bg-accent/90 gap-2">
                  <Plus className="h-4 w-4" /> Add New Driver
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingDriver ? "Edit Driver" : "Add New Driver"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input 
                      placeholder="e.g. Rahul Sharma" 
                      value={formData.name} 
                      onChange={(e) => setFormData({...formData, name: e.target.value})} 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input 
                      placeholder="+91 00000-00000" 
                      value={formData.phone} 
                      onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Assign Vehicle</Label>
                    <Select value={formData.assignedVehicleId} onValueChange={(val) => setFormData({...formData, assignedVehicleId: val})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Not Assigned</SelectItem>
                        {vehicles?.map(v => (
                          <SelectItem key={v.id} value={v.id}>{v.name} ({v.type})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <DialogFooter className="pt-4">
                    <Button type="submit" className="w-full font-bold bg-accent">
                      {editingDriver ? "Update Driver" : "Save Driver"}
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
                    <TableHead>Driver Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Assigned Vehicle</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-10">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                      </TableCell>
                    </TableRow>
                  ) : drivers && drivers.length > 0 ? (
                    drivers.map((d) => {
                      const assignedVehicle = vehicles?.find(v => v.id === d.assignedVehicleId);
                      return (
                        <TableRow key={d.id}>
                          <TableCell className="font-bold">{d.name}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 text-sm">
                              <Phone className="h-3 w-3 text-muted-foreground" /> {d.phone}
                            </div>
                          </TableCell>
                          <TableCell>
                            {assignedVehicle ? (
                              <div className="flex items-center gap-2 text-sm font-medium">
                                <Car className="h-3 w-3 text-primary" /> {assignedVehicle.name}
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground italic">Unassigned</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" onClick={() => handleEdit(d)}>
                                <Edit3 className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(d.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                        No drivers registered.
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
