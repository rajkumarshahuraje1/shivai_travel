
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TrustStats from "@/components/TrustStats";
import Fleet from "@/components/Fleet";
import Destinations from "@/components/Destinations";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-grow">
        <Hero />
        <Fleet />
        <Destinations />
        {/* TrustStats is now positioned at the bottom of the main content */}
        <TrustStats />
      </main>
      <Footer />
    </div>
  );
}
