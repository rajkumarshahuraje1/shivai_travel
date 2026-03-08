"use client";

import Link from "next/link";
import { Phone, Menu, X, LogOut, LayoutDashboard, ShieldCheck } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useUser, useAuth, useDoc, useMemoFirebase, useFirestore } from "@/firebase";
import { doc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";

const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "Fleet", href: "/#fleet" },
  { name: "Destinations", href: "/#destinations" },
  { name: "Book a Car", href: "/dashboard/book" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);

  // Check if user is admin using memoized reference
  const adminDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(db, 'roles_admin', user.uid);
  }, [user, db]);
  
  const { data: adminData } = useDoc(adminDocRef);
  const isAdmin = !!adminData;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/");
  };

  return (
    <header className={cn(
      "sticky top-0 z-50 w-full border-b transition-all duration-300",
      isScrolled ? "bg-background/95 backdrop-blur shadow-md" : "bg-background"
    )}>
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center space-x-2">
            <span className="font-headline text-2xl font-extrabold tracking-tight text-primary">
              SHIVAI <span className="text-foreground">TRAVELS</span>
            </span>
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center space-x-6">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              {link.name}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin/dashboard" className="text-sm font-bold text-accent flex items-center gap-1">
              <ShieldCheck className="h-4 w-4" /> Admin Panel
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {!isUserLoading && (
            <>
              {user ? (
                <div className="hidden sm:flex items-center gap-3">
                  <Link href="/dashboard">
                    <Button variant="ghost" size="sm" className="flex items-center gap-2 font-bold">
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Button>
                  </Link>
                  <Button variant="outline" size="sm" onClick={handleLogout} className="flex items-center gap-2 font-bold">
                    <LogOut className="h-4 w-4" />
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link href="/login">
                    <Button variant="ghost" size="sm" className="font-bold">Login</Button>
                  </Link>
                  <Link href="/register">
                    <Button size="sm" className="font-bold">Register</Button>
                  </Link>
                </div>
              )}
            </>
          )}
          
          <a href="tel:9307905613" className="hidden xs:block">
            <Button className="bg-accent hover:bg-accent/90 text-white flex items-center gap-2 rounded-full font-bold px-4 h-9 text-xs shadow-md">
              <Phone className="h-4 w-4 fill-current" />
              <span>CALL NOW</span>
            </Button>
          </a>
          
          <button
            className="md:hidden p-2"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle Menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <div
        className={cn(
          "fixed inset-0 top-16 z-50 h-[calc(100vh-64px)] w-full bg-background transition-transform duration-300 ease-in-out md:hidden",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <nav className="flex flex-col items-center justify-start pt-10 space-y-6">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="text-xl font-semibold text-foreground hover:text-primary transition-colors"
            >
              {link.name}
            </Link>
          ))}
          
          <div className="w-full px-8 pt-6 space-y-3">
            {!isUserLoading && (
              <>
                {user ? (
                  <>
                    <Link href="/dashboard" className="block w-full" onClick={() => setIsOpen(false)}>
                      <Button variant="outline" className="w-full py-6 text-lg font-bold">Dashboard</Button>
                    </Link>
                    {isAdmin && (
                      <Link href="/admin/dashboard" className="block w-full" onClick={() => setIsOpen(false)}>
                        <Button variant="outline" className="w-full py-6 text-lg text-accent border-accent font-bold">Admin Portal</Button>
                      </Link>
                    )}
                    <Button variant="ghost" className="w-full py-6 text-lg font-bold" onClick={() => { handleLogout(); setIsOpen(false); }}>Logout</Button>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="block w-full" onClick={() => setIsOpen(false)}>
                      <Button variant="outline" className="w-full py-6 text-lg font-bold">Login</Button>
                    </Link>
                    <Link href="/register" className="block w-full" onClick={() => setIsOpen(false)}>
                      <Button className="w-full py-6 text-lg font-bold">Register</Button>
                    </Link>
                  </>
                )}
              </>
            )}
            <a href="tel:9307905613" className="block w-full" onClick={() => setIsOpen(false)}>
              <Button className="bg-accent hover:bg-accent/90 text-white flex items-center justify-center gap-2 rounded-full font-bold w-full py-6 text-lg shadow-lg">
                <Phone className="h-5 w-5 fill-current" />
                <span>Call Support</span>
              </Button>
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
