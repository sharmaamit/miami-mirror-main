import { Link } from "react-router-dom";
import { Facebook, Twitter, Youtube, Instagram, Phone, Mail, MapPin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-footer text-footer-foreground">
      {/* Main Footer */}
      <div className="gov-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Contact Info */}
          <div>
            <h3 className="font-heading font-bold text-lg mb-4 border-b border-footer-foreground/20 pb-2">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin size={16} className="mt-1 flex-shrink-0" />
                <span>
                  701 NW 1st Court, 14th Floor<br />
                  Miami, FL 33136
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={16} />
                <a href="tel:786-469-2100" className="hover:underline">786-469-2100</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={16} />
                <a href="mailto:housing@miamidade.gov" className="hover:underline">housing@miamidade.gov</a>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading font-bold text-lg mb-4 border-b border-footer-foreground/20 pb-2">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/public-housing" className="hover:underline">Public Housing</Link></li>
              <li><Link to="/section-8" className="hover:underline">Section 8 Vouchers</Link></li>
              <li><Link to="/own-your-future" className="hover:underline">Homeownership Programs</Link></li>
              <li><Link to="/development" className="hover:underline">Development Opportunities</Link></li>
              <li><Link to="/news" className="hover:underline">News & Events</Link></li>
              <li><Link to="/about/contact" className="hover:underline">Contact Us</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-heading font-bold text-lg mb-4 border-b border-footer-foreground/20 pb-2">
              Resources
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/more/forms" className="hover:underline">Forms & Documents</Link></li>
              <li><Link to="/more/faqs" className="hover:underline">FAQs</Link></li>
              <li><Link to="/more/fraud" className="hover:underline">Report Fraud</Link></li>
              <li><a href="#" className="hover:underline">ADA Accessibility</a></li>
              <li><a href="#" className="hover:underline">Privacy Policy</a></li>
            </ul>
          </div>

          {/* Connect With Us */}
          <div>
            <h3 className="font-heading font-bold text-lg mb-4 border-b border-footer-foreground/20 pb-2">
              Connect With Us
            </h3>
            <div className="flex gap-3 mb-6">
              <a 
                href="#" 
                className="w-10 h-10 bg-footer-foreground/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Facebook size={20} />
              </a>
              <a 
                href="#" 
                className="w-10 h-10 bg-footer-foreground/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Twitter size={20} />
              </a>
              <a 
                href="#" 
                className="w-10 h-10 bg-footer-foreground/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Youtube size={20} />
              </a>
              <a 
                href="#" 
                className="w-10 h-10 bg-footer-foreground/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Instagram size={20} />
              </a>
            </div>
            <p className="text-sm text-footer-foreground/70">
              Stay connected with Miami-Dade County for the latest news and updates.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-footer-foreground/20">
        <div className="gov-container py-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-footer-foreground/70">
            <p>© 2024 Miami-Dade County. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:underline">Terms of Use</a>
              <a href="#" className="hover:underline">Privacy Policy</a>
              <a href="#" className="hover:underline">Sitemap</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
