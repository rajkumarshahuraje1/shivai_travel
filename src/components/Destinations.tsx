"use client";

import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const DESTINATION_DATA = [
  { id: "dest-goa", name: "Goa", tagline: "Sun, Sand & Party" },
  { id: "dest-mumbai", name: "Mumbai", tagline: "City of Dreams" },
  { id: "dest-delhi", name: "Delhi", tagline: "Heart of India" },
  { id: "dest-jaipur", name: "Jaipur", tagline: "The Pink City" },
  { id: "dest-manali", name: "Manali", tagline: "Valley of Gods" },
  { id: "dest-ladakh", name: "Ladakh", tagline: "Land of High Passes" },
  { id: "dest-kerala", name: "Kerala", tagline: "God's Own Country" },
  { id: "dest-rishikesh", name: "Rishikesh", tagline: "Yoga Capital" },
  { id: "dest-ooty", name: "Ooty", tagline: "Queen of Hill Stations" },
  { id: "dest-varanasi", name: "Varanasi", tagline: "The Spiritual Soul" },
];

export default function Destinations() {
  return (
    <section id="destinations" className="bg-secondary/50 py-20">
      <div className="container mx-auto px-4">
        <div className="mb-16 text-center">
          <Badge className="mb-4 px-4 py-1 text-sm bg-primary/10 text-primary hover:bg-primary/20" variant="outline">
            Travel Guide
          </Badge>
          <h2 className="font-headline text-3xl md:text-5xl font-extrabold mb-4">
            Popular Destinations in India
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            From the serene backwaters of Kerala to the rugged mountains of Ladakh, explore the best of India with SHIVAI TRAVELS.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {DESTINATION_DATA.map((dest) => {
            const imageData = PlaceHolderImages.find((img) => img.id === dest.id);
            return (
              <Card key={dest.id} className="group border-none shadow-md overflow-hidden transition-all hover:-translate-y-2 hover:shadow-xl">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={imageData?.imageUrl || "https://placehold.co/600x800"}
                    alt={dest.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    data-ai-hint={imageData?.imageHint || "travel destination"}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                  <div className="absolute bottom-0 left-0 p-4 text-white">
                    <h3 className="text-xl font-bold leading-none mb-2">{dest.name}</h3>
                    <p className="text-xs text-white/80 font-medium">{dest.tagline}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
