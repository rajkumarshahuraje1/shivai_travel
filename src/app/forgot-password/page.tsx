
"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useAuth } from "@/firebase";
import { sendPasswordResetEmail } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Mail, ArrowLeft, Loader2, CheckCircle, ShieldAlert } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const { toast } = useToast();
  const auth = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const targetEmail = email.trim().toLowerCase();

    try {
      // NOTE: Firebase sendPasswordResetEmail returns success even if user doesn't exist 
      // to prevent email enumeration.
      await sendPasswordResetEmail(auth, targetEmail);
      setIsSent(true);
      toast({
        title: "Process Initiated",
        description: "If this email is registered, you will receive a reset link shortly.",
      });
    } catch (error: any) {
      toast({
        title: "Communication Error",
        description: error.message || "Could not reach the authentication server.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-grow flex items-center justify-center py-20 px-4">
        <div className="w-full max-w-md relative">
          <div className="absolute -top-12 -left-12 w-24 h-24 bg-primary/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-12 -right-12 w-24 h-24 bg-accent/10 rounded-full blur-3xl animate-pulse" />
          
          <Card className="border-none shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-3xl overflow-hidden bg-white/80 backdrop-blur-xl">
            <CardHeader className="space-y-4 text-center pb-8 pt-10">
              <div className="w-20 h-20 bg-slate-900 rounded-2xl flex items-center justify-center text-white mx-auto shadow-xl rotate-3 transition-transform hover:rotate-0 duration-500">
                <ShieldAlert className="h-10 w-10" />
              </div>
              <div className="space-y-1">
                <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Account <span className="text-primary">Recovery</span></CardTitle>
                <CardDescription className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.2em]">Secure Authentication Protocol</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="px-8 pb-8">
              {isSent ? (
                <div className="text-center space-y-6 py-4 animate-in fade-in zoom-in duration-500">
                  <div className="w-16 h-16 bg-green-500/10 text-green-600 rounded-full flex items-center justify-center mx-auto border border-green-200">
                    <CheckCircle className="h-8 w-8" />
                  </div>
                  <div className="space-y-2">
                    <p className="font-black italic text-xl tracking-tight">Email Dispatched</p>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">
                      If an account exists for <span className="text-slate-900 font-bold">{email}</span>, a secure recovery link has been sent. Please check your inbox and spam folder.
                    </p>
                  </div>
                  <Link href="/login" className="block pt-4">
                    <Button variant="outline" className="w-full h-12 rounded-xl font-black uppercase tracking-tighter border-slate-200 hover:bg-slate-50">
                      Return to Terminal
                    </Button>
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                      Identity Identifier (Email)
                    </Label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                      <Input 
                        id="email" 
                        type="email" 
                        placeholder="your@email.com" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        required 
                        className="pl-12 h-14 bg-slate-50 border-slate-100 rounded-xl font-bold focus:ring-primary focus:border-primary transition-all shadow-sm"
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full h-16 text-lg font-black uppercase italic tracking-tight bg-slate-900 hover:bg-slate-800 shadow-xl transition-all active:scale-95 group" disabled={isLoading}>
                    {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : (
                      <span className="flex items-center gap-2">
                        Request Recovery <ArrowLeft className="h-5 w-5 rotate-180 transition-transform group-hover:translate-x-1" />
                      </span>
                    )}
                  </Button>
                  <div className="text-center pt-2">
                    <Link href="/login" className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-colors">
                      <ArrowLeft className="h-3 w-3" /> Back to Terminal
                    </Link>
                  </div>
                </form>
              )}
            </CardContent>
            <CardFooter className="bg-slate-950 p-6 text-center justify-center">
              <p className="text-[9px] text-slate-500 uppercase tracking-[0.4em] font-black opacity-60">
                End-to-End Encryption Enabled
              </p>
            </CardFooter>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
