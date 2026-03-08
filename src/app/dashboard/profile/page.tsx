
"use client";

import { useState, useEffect } from "react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { doc, updateDoc } from "firebase/firestore";
import { User, Mail, Phone, ArrowLeft, Loader2, Save } from "lucide-react";
import Link from "next/link";

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(db, "users", user.uid);
  }, [db, user?.uid]);

  const { data: userData, isLoading: isProfileLoading } = useDoc(userDocRef);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
  });

  useEffect(() => {
    if (!isUserLoading && !user) router.push("/login");
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (userData) {
      setFormData({
        name: userData.name || "",
        phone: userData.phone || "",
      });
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSaving(true);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        name: formData.name,
        phone: formData.phone,
      });

      toast({
        title: "Profile updated",
        description: "Your details have been saved successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Update failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isUserLoading || isProfileLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-grow bg-secondary/20 py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <Link href="/dashboard">
            <Button variant="ghost" className="mb-6 gap-2">
              <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Button>
          </Link>

          <Card className="shadow-2xl border-none">
            <CardHeader className="text-center border-b pb-8">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                <User className="h-10 w-10" />
              </div>
              <CardTitle className="text-2xl font-bold">Personal Profile</CardTitle>
              <CardDescription>Update your contact information below.</CardDescription>
            </CardHeader>
            <CardContent className="pt-8 p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" /> Registered Email
                  </Label>
                  <Input id="email" value={user.email || ""} disabled className="bg-muted cursor-not-allowed" />
                  <p className="text-[10px] text-muted-foreground">Email address cannot be changed for security reasons.</p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center gap-2 font-semibold">
                    <User className="h-4 w-4 text-primary" /> Full Name
                  </Label>
                  <Input id="name" placeholder="Enter your full name" value={formData.name} onChange={handleChange} required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2 font-semibold">
                    <Phone className="h-4 w-4 text-primary" /> Phone Number
                  </Label>
                  <Input id="phone" placeholder="+91 00000-00000" value={formData.phone} onChange={handleChange} required />
                </div>

                <Button type="submit" className="w-full py-7 text-lg font-bold rounded-xl shadow-lg mt-6" disabled={isSaving}>
                  {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : (
                    <>
                      <Save className="mr-2 h-5 w-5" /> Save Profile Details
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
