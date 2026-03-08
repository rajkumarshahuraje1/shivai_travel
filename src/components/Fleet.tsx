
"use client";

import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Briefcase, Fuel, Info, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useUser } from "@/firebase";

const FLEET_DATA = [
  { 
    id: "fleet-sedan", 
    name: "Swift Dzire / Etios", 
    type: "Executive Sedan", 
    capacity: "4+1", 
    size: "Compact",
    bags: "2 Large",
    category: "Economy"
  },
  { 
    id: "fleet-innova", 
    name: "Innova Crysta", 
    type: "Premium MUV", 
    capacity: "6+1 / 7+1", 
    size: "Full Size SUV",
    bags: "4 Large",
    category: "Luxury"
  },
  { 
    id: "fleet-fortuner", 
    name: "Toyota Fortuner", 
    type: "Luxury SUV", 
    capacity: "6+1", 
    size: "Large 4x4",
    bags: "3 Large",
    category: "Premium"
  },
  { 
    id: "fleet-ertiga", 
    name: "Maruti Ertiga", 
    type: "Family MUV", 
    capacity: "6+1", 
    size: "Mid-Size SUV",
    bags: "2 Large",
    category: "Comfort"
  },
  { 
    id: "fleet-tempo", 
    name: "Tempo Traveller", 
    type: "Group Coach", 
    capacity: "12 / 17 / 26", 
    size: "Extra Large",
    bags: "10+ Large",
    category: "Group"
  },
];

export default function Fleet() {
  const { user } = useUser();

  return (
    <section id="fleet" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="mb-16 text-center">
          <Badge className="mb-4 px-4 py-1 text-sm bg-primary/10 text-primary hover:bg-primary/20" variant="outline">
            Our Fleet
          </Badge>
          <h2 className="font-headline text-3xl md:text-5xl font-extrabold mb-4">
            Manage Your Choice
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            We provide vehicles of all sizes to fit your travel group perfectly. From compact sedans to extra-large tempo travellers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FLEET_DATA.map((car) => {
            const imageData = PlaceHolderImages.find((img) => img.id === car.id);
            return (
              <Card key={car.id} className="overflow-hidden border-none shadow-lg transition-all hover:shadow-2xl group flex flex-col">
                <div className="relative aspect-video overflow-hidden bg-muted">
                  <Image
                    src={imageData?.imageUrl || "https://placehold.co/800x450"}
                    alt={car.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    data-ai-hint={imageData?.imageHint || "car"}
                  />
                  <div className="absolute top-4 right-4 flex flex-col gap-2">
                    <Badge className="bg-white/95 text-primary font-bold shadow-sm backdrop-blur-sm">
                      {car.category}
                    </Badge>
                    <Badge variant="secondary" className="bg-accent text-white font-semibold shadow-sm border-none">
                      {car.size}
                    </Badge>
                  </div>
                </div>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start mb-1">
                    <CardTitle className="text-xl font-bold">{car.name}</CardTitle>
                  </div>
                  <p className="text-sm text-primary font-medium">{car.type}</p>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col">
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t mb-6">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4 text-primary" />
                      <span>{car.capacity} Seats</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Briefcase className="h-4 w-4 text-primary" />
                      <span>{car.bags}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Fuel className="h-4 w-4 text-primary" />
                      <span>Fully AC</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Info className="h-4 w-4 text-primary" />
                      <span>{car.size} Body</span>
                    </div>
                  </div>
                  <Link href={user ? `/dashboard/book?vehicle=${encodeURIComponent(car.name)}` : "/login"} className="mt-auto">
                    <Button className="w-full font-bold group">
                      Book This Vehicle <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
