"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ChevronRight, ShieldCheck, Clock, Tag, Users } from "lucide-react";
import Link from "next/link";
import { useUser } from "@/firebase";

export default function Hero() {
  const { user } = useUser();
  const heroImage = PlaceHolderImages.find((img) => img.id === "hero-suv");
  const secondarySuvImage = PlaceHolderImages.find((img) => img.id === "fleet-innova");

  return (
    <section id="home" className="relative overflow-hidden bg-background py-12 md:py-24">
      <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-8 text-center lg:text-left">
          <div className="space-y-4">
            <h1 className="font-headline text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
              Premium <span className="text-primary underline decoration-primary/20">SUV & Sedan</span> Rentals in India
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0">
              Reliable, comfortable, and managed travel services. We ensure your safety with professional drivers and well-maintained vehicles of all sizes.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Link href={user ? "/dashboard/book" : "/login"}>
              <Button size="lg" className="rounded-full px-8 py-7 text-lg font-bold shadow-xl transition-all hover:scale-105 w-full sm:w-auto">
                {user ? "Book Your Ride" : "Sign In to Book"}
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/#fleet">
              <Button size="lg" variant="outline" className="rounded-full px-8 py-7 text-lg font-bold border-2 w-full sm:w-auto">
                Our Fleet
              </Button>
            </Link>
          </div>

          <div className="relative mt-8 rounded-2xl overflow-hidden shadow-xl border max-w-md mx-auto lg:mx-0 group aspect-[16/9]">
            <Image
              src={secondarySuvImage?.imageUrl || "https://placehold.co/800x450"}
              alt="Explore Our Ride"
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              data-ai-hint="white suv"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 text-white text-left">
              <p className="font-bold text-lg">Reliable SUV Fleet</p>
              <p className="text-xs opacity-90">Experience luxury and comfort on every trip.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 pt-4 text-xs sm:text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              24/7 Service
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Professional Drivers
            </div>
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-primary" />
              Best Price Guarantee
            </div>
          </div>
        </div>
        <div className="relative group">
          <div className="absolute -inset-4 bg-primary/10 blur-3xl rounded-full opacity-50" />
          <div className="relative rounded-2xl overflow-hidden shadow-2xl transition-transform duration-500 group-hover:scale-[1.01] border">
            <Image
              src={heroImage?.imageUrl || "https://placehold.co/1200x800"}
              alt="Premium SUV Travel"
              width={1200}
              height={800}
              className="object-cover w-full h-[300px] md:h-[450px]"
              data-ai-hint="white suv"
              priority
            />
          </div>
          <div className="absolute -bottom-4 -right-4 bg-white p-5 rounded-2xl shadow-xl hidden md:block border">
            <p className="font-bold text-primary text-lg">Innova Crysta</p>
            <p className="text-xs text-muted-foreground font-medium">Most Popular for Outstation</p>
            <div className="mt-2 flex items-center gap-1 text-[10px] bg-primary/10 text-primary px-2 py-1 rounded-full w-fit">
              <Users className="h-3 w-3" />
              7-Seater Available
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}