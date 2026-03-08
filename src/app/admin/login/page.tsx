"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useAuth, useFirestore } from "@/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import { ShieldCheck, Mail, Lock, Loader2, Activity } from "lucide-react";

const ADMIN_EMAIL = "rajkumarshahuraje143@gmail.com";
const ADMIN_PASSWORD = "Rajkumar@2509";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const db = useFirestore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const targetEmail = email.trim().toLowerCase();

    // Strict validation for the one pre-defined admin
    if (targetEmail !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      setIsLoading(false);
      toast({
        title: "Access Denied",
        description: "Invalid administrator credentials for this terminal.",
        variant: "destructive",
      });
      return;
    }

    try {
      let user;
      try {
        // Attempt standard sign in
        const userCredential = await signInWithEmailAndPassword(auth, targetEmail, password);
        user = userCredential.user;
      } catch (signInError: any) {
        // If user doesn't exist yet in Firebase Auth, auto-provision for the pre-defined admin
        if (signInError.code === "auth/user-not-found" || signInError.code === "auth/invalid-credential") {
           const createCredential = await createUserWithEmailAndPassword(auth, targetEmail, password);
           user = createCredential.user;
           
           // Initialize User profile
           await setDoc(doc(db, "users", user.uid), {
             id: user.uid,
             name: "Primary Admin",
             email: targetEmail,
             isAdmin: true,
             createdAt: serverTimestamp(),
           });
        } else {
          throw signInError;
        }
      }

      // Ensure role exists in the dedicated admin collection
      const adminRoleRef = doc(db, "roles_admin", user.uid);
      const adminDoc = await getDoc(adminRoleRef);
      
      if (!adminDoc.exists()) {
        await setDoc(adminRoleRef, {
          email: targetEmail,
          grantedAt: serverTimestamp(),
        });
      }

      toast({
        title: "Authorization Successful",
        description: "Terminal access granted. Welcome back, Administrator.",
      });
      router.push("/admin/dashboard");
    } catch (error: any) {
      toast({
        title: "Authentication Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <Navbar />
      <main className="flex-grow flex items-center justify-center py-12 px-4 relative overflow-hidden">
        {/* Dynamic Background Elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Activity size={400} className="text-primary" />
        </div>

        <Card className="w-full max-w-md shadow-[0_0_80px_rgba(0,0,0,0.6)] border-white/5 bg-slate-900/40 backdrop-blur-2xl relative z-10 rounded-[2.5rem] overflow-hidden">
          <CardHeader className="space-y-4 text-center text-white pb-10 pt-12">
            <div className="w-24 h-24 bg-primary/20 rounded-[2rem] flex items-center justify-center text-primary mx-auto mb-2 border border-primary/30 shadow-[0_0_40px_rgba(255,165,0,0.15)] rotate-6 transition-transform hover:rotate-0 duration-700">
              <ShieldCheck className="h-14 w-14 -rotate-6 transition-transform group-hover:rotate-0" />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-4xl font-black tracking-tighter uppercase italic">Terminal <span className="text-primary">Entry</span></CardTitle>
              <CardDescription className="text-slate-500 font-black uppercase text-[10px] tracking-[0.3em] opacity-80">Administrative Gateway 2.0</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-10 pb-10">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">
                  System Identity
                </Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 group-focus-within:text-primary transition-colors" />
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="admin@shivaitravels.com" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                    className="bg-black/40 border-white/5 text-white placeholder:text-slate-700 pl-12 h-16 rounded-2xl focus:ring-primary focus:border-primary transition-all font-bold text-lg"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                    Access Key
                  </Label>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 group-focus-within:text-primary transition-colors" />
                  <Input 
                    id="password" 
                    type="password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required 
                    className="bg-black/40 border-white/5 text-white pl-12 h-16 rounded-2xl focus:ring-primary focus:border-primary transition-all font-bold text-lg"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full h-18 text-xl font-black italic uppercase tracking-tight bg-primary hover:bg-primary/90 text-white shadow-[0_20px_40px_rgba(255,165,0,0.2)] transition-all active:scale-95 group relative overflow-hidden rounded-2xl" disabled={isLoading}>
                <span className="relative z-10 flex items-center justify-center gap-2 py-4">
                  {isLoading ? <Loader2 className="h-7 w-7 animate-spin" /> : "Authorize Access"}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              </Button>
            </form>
          </CardContent>
          <CardFooter className="text-center justify-center border-t border-white/5 p-8 bg-black/40">
            <div className="flex flex-col gap-1">
              <div className="text-[10px] text-slate-600 uppercase tracking-[0.5em] font-black">
                Secure Channel Active
              </div>
              <div className="text-[8px] text-slate-700 font-bold uppercase tracking-widest">
                ID: {ADMIN_EMAIL}
              </div>
            </div>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
