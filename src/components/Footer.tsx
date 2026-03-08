import { Phone, Mail, MapPin, Facebook, Instagram, Twitter } from "lucide-react";

export default function Footer() {
  return (
    <footer id="contact" className="bg-foreground text-background py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="space-y-6">
            <h2 className="font-headline text-2xl font-extrabold text-primary">
              SHIVAI TRAVELS
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Providing premium travel services since 2010. Your comfort and safety are our top priorities. Explore India with the most reliable travel partner.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="p-2 bg-muted/10 rounded-full hover:bg-primary transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 bg-muted/10 rounded-full hover:bg-primary transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 bg-muted/10 rounded-full hover:bg-primary transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="font-bold text-lg">Quick Links</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><a href="#home" className="hover:text-primary transition-colors">Home</a></li>
              <li><a href="#fleet" className="hover:text-primary transition-colors">Fleet</a></li>
              <li><a href="#destinations" className="hover:text-primary transition-colors">Destinations</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Terms of Service</a></li>
            </ul>
          </div>

          <div className="space-y-6">
            <h3 className="font-bold text-lg">Services</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>Local City Tours</li>
              <li>Outstation Round Trips</li>
              <li>Airport Pickup & Drop</li>
              <li>Corporate Car Rental</li>
            </ul>
          </div>

          <div className="space-y-6">
            <h3 className="font-bold text-lg">Contact Us</h3>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-primary" />
                <a href="tel:+919307905613">+91 93079 05613</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary" />
                <a href="mailto:info@shivaitravels.com">info@shivaitravels.com</a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-primary" />
                <span>Sector 15, Gurgaon, Haryana, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-muted/20 text-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} SHIVAI TRAVELS. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
