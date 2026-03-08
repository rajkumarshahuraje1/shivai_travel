
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Phone, MessageCircle, Send, MapPin, Calendar, User, Car, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function BookingForm() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    pickup: "",
    drop: "",
    date: "",
    vehicle: "Innova Crysta",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (value: string) => {
    setFormData({ ...formData, vehicle: value });
  };

  const getDetailsString = () => {
    return `New Booking Request:%0A%0A*Name:* ${formData.name}%0A*Phone:* ${formData.phone}%0A*Pickup:* ${formData.pickup}%0A*Drop:* ${formData.drop}%0A*Date:* ${formData.date}%0A*Vehicle:* ${formData.vehicle}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      toast({
        title: "Incomplete details",
        description: "Please fill in at least Name and Phone Number.",
        variant: "destructive",
      });
      return;
    }

    // Trigger SMS
    const smsMessage = `New Booking Request: Name: ${formData.name}, Phone: ${formData.phone}, Pickup: ${formData.pickup}, Drop: ${formData.drop}, Date: ${formData.date}, Vehicle: ${formData.vehicle}`;
    // Use semicolon for iOS, question mark for others usually, but ?body works broadly.
    const smsUrl = `sms:9307905613?body=${encodeURIComponent(smsMessage)}`;
    window.location.href = smsUrl;

    toast({
      title: "Opening SMS App...",
      description: "Send the pre-filled message to confirm your booking.",
    });
  };

  const handleWhatsApp = () => {
    const text = getDetailsString();
    window.open(`https://wa.me/919307905613?text=${text}`, "_blank");
  };

  return (
    <section id="booking" className="py-20 bg-secondary/30">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="font-headline text-3xl md:text-5xl font-extrabold tracking-tight">
                BOOK YOUR TRIP
              </h2>
              <p className="text-lg text-muted-foreground">
                Enter your details below to get an instant quote and book your vehicle. We provide service across India.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-primary/10 text-primary shrink-0">
                  <MapPin className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Doorstep Pickup</h3>
                  <p className="text-sm text-muted-foreground">Reliable pickup from your home, hotel, or airport.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-primary/10 text-primary shrink-0">
                  <Car className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Verified Fleet</h3>
                  <p className="text-sm text-muted-foreground">All vehicles are well-maintained and GPS-enabled.</p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-accent/5 rounded-2xl border border-accent/20">
              <p className="font-semibold text-accent mb-2">Need Help?</p>
              <p className="text-sm text-muted-foreground mb-4">Our support team is available 24/7 for bookings.</p>
              <a href="tel:+919307905613" className="block">
                <Button className="w-full bg-accent hover:bg-accent/90 text-white rounded-full font-bold shadow-lg py-6 text-lg">
                  <Phone className="mr-2 h-5 w-5" />
                  Call 9307905613
                </Button>
              </a>
            </div>
          </div>

          <Card className="shadow-2xl border-primary/10 overflow-hidden">
            <CardHeader className="bg-primary text-primary-foreground p-6 md:p-8 text-center sm:text-left">
              <CardTitle className="text-2xl font-bold">Trip Details</CardTitle>
              <CardDescription className="text-primary-foreground/80 font-medium">Get a fast response via SMS or WhatsApp</CardDescription>
            </CardHeader>
            <CardContent className="p-6 md:p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="flex items-center gap-2 font-semibold"><User className="h-4 w-4 text-primary" /> Name</Label>
                    <Input id="name" name="name" placeholder="Enter your name" value={formData.name} onChange={handleInputChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="flex items-center gap-2 font-semibold"><Phone className="h-4 w-4 text-primary" /> Phone</Label>
                    <Input id="phone" name="phone" placeholder="+91 00000-00000" value={formData.phone} onChange={handleInputChange} required />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pickup" className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary" /> Pickup</Label>
                    <Input id="pickup" name="pickup" placeholder="City or Landmark" value={formData.pickup} onChange={handleInputChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="drop" className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary" /> Destination</Label>
                    <Input id="drop" name="drop" placeholder="City or Landmark" value={formData.drop} onChange={handleInputChange} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date" className="flex items-center gap-2 font-semibold"><Calendar className="h-4 w-4 text-primary" /> Travel Date</Label>
                    <Input id="date" name="date" type="date" value={formData.date} onChange={handleInputChange} className="block" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vehicle" className="flex items-center gap-2 font-semibold"><Car className="h-4 w-4 text-primary" /> Vehicle Choice</Label>
                    <Select onValueChange={handleSelectChange} defaultValue="Innova Crysta">
                      <SelectTrigger className="w-full relative z-10">
                        <SelectValue placeholder="Select vehicle" />
                      </SelectTrigger>
                      <SelectContent className="z-[100]">
                        <SelectItem value="Swift Dzire / Etios">Swift Dzire / Etios (Sedan)</SelectItem>
                        <SelectItem value="Innova Crysta">Innova Crysta (Premium SUV)</SelectItem>
                        <SelectItem value="Toyota Fortuner">Toyota Fortuner (Luxury SUV)</SelectItem>
                        <SelectItem value="Maruti Ertiga">Maruti Ertiga (Budget MUV)</SelectItem>
                        <SelectItem value="Tempo Traveller">Tempo Traveller (Group Coach)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="pt-4 flex flex-col gap-3">
                  <Button type="submit" className="w-full bg-primary py-7 text-lg font-bold rounded-xl shadow-lg hover:bg-primary/90 transition-all">
                    <MessageSquare className="mr-2 h-5 w-5" />
                    Book via SMS
                  </Button>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Button type="button" variant="outline" className="border-green-600 text-green-600 hover:bg-green-50 py-6 font-bold rounded-xl" onClick={handleWhatsApp}>
                      <MessageCircle className="mr-2 h-5 w-5 fill-current" />
                      WhatsApp
                    </Button>
                    <a href="tel:+919307905613" className="w-full">
                      <Button type="button" variant="outline" className="w-full border-accent text-accent hover:bg-accent/5 py-6 font-bold rounded-xl">
                        <Phone className="mr-2 h-5 w-5" />
                        Call Support
                      </Button>
                    </a>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
