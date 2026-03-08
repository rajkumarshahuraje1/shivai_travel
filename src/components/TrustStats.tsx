"use client";

import { useEffect, useState, useRef } from "react";
import { Star, StarHalf, Car, UserCheck, Bus } from "lucide-react";
import { cn } from "@/lib/utils";

interface CounterProps {
  end: number;
  label: string;
  subLabel: string;
  icon: React.ReactNode;
  suffix?: string;
}

const AnimatedCounter = ({ end, label, subLabel, icon, suffix = "" }: CounterProps) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let start = 0;
    const duration = 2000;
    const increment = end / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [isVisible, end]);

  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (count / end) * circumference;

  return (
    <div ref={containerRef} className="flex flex-col items-center text-center space-y-4">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle
            cx="64"
            cy="64"
            r="45"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-muted/20"
          />
          <circle
            cx="64"
            cy="64"
            r="45"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={isVisible ? offset : circumference}
            className="text-primary transition-all duration-100 ease-out"
            strokeLinecap="round"
          />
        </svg>
        <div className="z-10 flex flex-col items-center">
          <div className="mb-1 text-primary">{icon}</div>
          <span className="text-2xl font-bold tabular-nums">
            {count}{suffix}
          </span>
        </div>
      </div>
      <div className="space-y-1">
        <h3 className="font-bold text-lg leading-tight">{label}</h3>
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">{subLabel}</p>
      </div>
    </div>
  );
};

const AnimatedRating = () => {
  const [rating, setRating] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const targetRating = 4.2;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let start = 0;
    const duration = 2000;
    const increment = targetRating / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= targetRating) {
        setRating(targetRating);
        clearInterval(timer);
      } else {
        setRating(start);
      }
    }, 16);

    return () => clearInterval(timer);
  }, [isVisible, targetRating]);

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (rating >= i) {
        stars.push(<Star key={i} className="w-6 h-6 fill-primary text-primary" />);
      } else if (rating > i - 1) {
        // Show half star if rating is between i-1 and i
        stars.push(<StarHalf key={i} className="w-6 h-6 fill-primary text-primary" />);
      } else {
        stars.push(<Star key={i} className="w-6 h-6 text-muted/30" />);
      }
    }
    return stars;
  };

  return (
    <div ref={sectionRef} className="flex flex-col items-center mb-16 space-y-3">
      <div className="flex items-center gap-1">
        {renderStars()}
      </div>
      <div className="text-center">
        <p className="text-3xl font-extrabold tabular-nums text-primary">
          {rating.toFixed(1)} <span className="text-foreground text-xl font-bold">out of 5 stars</span>
        </p>
        <p className="text-muted-foreground font-medium">
          "Rated {targetRating}/5 by our happy customers"
        </p>
      </div>
    </div>
  );
};

export default function TrustStats() {
  return (
    <section className="py-16 bg-white border-y">
      <div className="container mx-auto px-4">
        <AnimatedRating />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 max-w-4xl mx-auto">
          <AnimatedCounter
            end={1000}
            suffix="+"
            label="Total Rides Completed"
            subLabel="Reliability"
            icon={<Car className="w-6 h-6" />}
          />
          <AnimatedCounter
            end={100}
            label="Verified Drivers"
            subLabel="Expertise"
            icon={<UserCheck className="w-6 h-6" />}
          />
          <AnimatedCounter
            end={50}
            label="Cars, Buses & Tempo Travellers"
            subLabel="Choice"
            icon={<Bus className="w-6 h-6" />}
          />
        </div>
      </div>
    </section>
  );
}
