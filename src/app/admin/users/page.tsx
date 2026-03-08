
"use client";

import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { collection, query, orderBy } from "firebase/firestore";
import { Mail, Phone, Calendar, ArrowLeft, Search, User as UserIcon, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";

export default function AdminUsersPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const [filter, setFilter] = useState("");

  const usersQuery = useMemoFirebase(() => {
    return query(collection(db, "users"), orderBy("createdAt", "desc"));
  }, [db]);
  
  const { data: users, isLoading } = useCollection(usersQuery);

  useEffect(() => {
    if (!isUserLoading && !user) router.push("/admin/login");
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) return null;

  const filteredUsers = users?.filter(u => 
    u.name?.toLowerCase().includes(filter.toLowerCase()) || 
    u.email?.toLowerCase().includes(filter.toLowerCase())
  );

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
            <h1 className="text-3xl font-black">Customer Directory</h1>
          </div>

          <Card className="border-none shadow-sm mb-8">
            <CardContent className="p-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search customers by name or email..." 
                  className="pl-10" 
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-100">
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Contact Info</TableHead>
                    <TableHead>Joined On</TableHead>
                    <TableHead>Role</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-10">Loading customers...</TableCell>
                    </TableRow>
                  ) : filteredUsers && filteredUsers.length > 0 ? (
                    filteredUsers.map((u) => (
                      <TableRow key={u.id} className="hover:bg-slate-50/50">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                              <UserIcon className="h-5 w-5" />
                            </div>
                            <div className="font-bold">{u.name}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm font-medium flex items-center gap-2"><Mail className="h-3 w-3 text-muted-foreground" /> {u.email}</div>
                          <div className="text-sm font-medium flex items-center gap-2 mt-1"><Phone className="h-3 w-3 text-muted-foreground" /> {u.phone}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" /> 
                            {u.createdAt?.toDate ? u.createdAt.toDate().toLocaleDateString() : 'N/A'}
                          </div>
                        </TableCell>
                        <TableCell>
                          {u.isAdmin ? (
                            <div className="flex items-center gap-1 text-accent font-bold text-xs uppercase">
                              <ShieldCheck className="h-4 w-4" /> Administrator
                            </div>
                          ) : (
                            <span className="text-xs font-medium text-muted-foreground uppercase">Customer</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                        No customers found.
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
