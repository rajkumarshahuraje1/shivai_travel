"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth, useFirestore } from "@/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import { ShieldPlus, Mail, Lock, Loader2, User } from "lucide-react";

export default function AdminRegisterPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const db = useFirestore();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Enforce specific email
    if (formData.email !== "rajkumarshahuraje53@gmail.com") {
      toast({
        title: "Unauthorized Email",
        description: "Only the authorized primary administrator can register here.",
        variant: "destructive",
      });
      return;
    }

    // Enforce specific password
    if (formData.password !== "Rajkumar@2509") {
      toast({
        title: "Invalid Password",
        description: "Please use the assigned administrator password.",
        variant: "destructive",
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Passwords mismatch",
        description: "Your passwords do not match.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // 1. Save user profile
      await setDoc(doc(db, "users", user.uid), {
        id: user.uid,
        name: formData.name,
        email: formData.email,
        isAdmin: true,
        createdAt: serverTimestamp(),
      });

      // 2. Grant Admin Role in the dedicated collection
      await setDoc(doc(db, "roles_admin", user.uid), {
        email: formData.email,
        grantedAt: serverTimestamp(),
      });

      toast({
        title: "Admin account created",
        description: "Welcome to the Shiva Travels control panel.",
      });
      router.push("/admin/dashboard");
    } catch (error: any) {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-900">
      <Navbar />
      <main className="flex-grow flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-md shadow-2xl border-accent/20">
          <CardHeader className="space-y-1 text-center">
            <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center text-accent mx-auto mb-4">
              <ShieldPlus className="h-10 w-10" />
            </div>
            <CardTitle className="text-3xl font-extrabold tracking-tight">Admin Registration</CardTitle>
            <CardDescription>Setup the primary administrative account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-2"><User className="h-4 w-4" /> Full Name</Label>
                <Input id="name" placeholder="Admin Name" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2"><Mail className="h-4 w-4" /> Admin Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="rajkumarshahuraje53@gmail.com" 
                  value={formData.email} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="flex items-center gap-2"><Lock className="h-4 w-4" /> Assigned Password</Label>
                <Input id="password" type="password" value={formData.password} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="flex items-center gap-2"><Lock className="h-4 w-4" /> Confirm Password</Label>
                <Input id="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} required />
              </div>
              <Button type="submit" className="w-full py-6 text-lg font-bold bg-accent hover:bg-accent/90" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Verify & Create Admin"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="text-center justify-center">
            <Link href="/admin/login" className="text-sm text-muted-foreground hover:text-primary underline">
              Already have the admin account? Login
            </Link>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
