import { Link } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { 
  Bell, TrendingUp, FileText, Calendar, AlertCircle, User, 
  Phone, Mail, MapPin, Clock, HelpCircle, Download, 
  Home, Building, DollarSign, Users, ExternalLink, Megaphone
} from "lucide-react";

const Sidebar = () => {
  const [directorExpanded, setDirectorExpanded] = useState(true);
  const [directorHovered, setDirectorHovered] = useState(false);
  const [directorHoverTimeout, setDirectorHoverTimeout] = useState<NodeJS.Timeout | null>(null);
  const [importantExpanded, setImportantExpanded] = useState(true);
  const [importantHovered, setImportantHovered] = useState(false);
  const [importantHoverTimeout, setImportantHoverTimeout] = useState<NodeJS.Timeout | null>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Director's message: collapse after 10 seconds, then expand on hover, collapse after 5 seconds
  useEffect(() => {
    const timer1 = setTimeout(() => {
      setDirectorExpanded(false);
    }, 10000);
    return () => clearTimeout(timer1);
  }, []);

  // Director's message: expand on hover after initial collapse with 1 second delay
  useEffect(() => {
    if (directorHoverTimeout) {
      clearTimeout(directorHoverTimeout);
    }
    
    if (directorHovered && !directorExpanded) {
      const timer = setTimeout(() => {
        setDirectorExpanded(true);
      }, 1000);
      setDirectorHoverTimeout(timer);
      return () => clearTimeout(timer);
    } else if (!directorHovered && directorExpanded) {
      const timer = setTimeout(() => {
        setDirectorExpanded(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [directorHovered, directorExpanded]);

  // Important messages: collapse after 5 seconds, expand on hover with 1 second delay
  useEffect(() => {
    const timer1 = setTimeout(() => {
      setImportantExpanded(false);
    }, 5000);
    return () => clearTimeout(timer1);
  }, []);

  useEffect(() => {
    if (importantHoverTimeout) {
      clearTimeout(importantHoverTimeout);
    }
    
    if (importantHovered && !importantExpanded) {
      const timer = setTimeout(() => {
        setImportantExpanded(true);
      }, 1000);
      setImportantHoverTimeout(timer);
      return () => clearTimeout(timer);
    } else if (!importantHovered && importantExpanded) {
      const timer = setTimeout(() => {
        setImportantExpanded(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [importantHovered, importantExpanded]);


  const importantMessages = [
    {
      text: "Find your Project-Based Voucher (PBV) Program Selection Results by using the",
      linkText: "Lottery Checker",
      href: "/lottery-checker",
    },
    {
      text: "Condo Special Assessment Program paused starting August 5.",
      linkText: "Learn more",
      href: "/condo-program",
      suffix: "about the program",
    },
    {
      text: "Public Notice Housing and Community Development Proposed",
      linkText: "Fiscal Year 2025-2026 Capital Fund Program Plan",
      href: "/notices",
    },
  ];

  const quickLinks = [
    { icon: FileText, label: "Apply for Housing", href: "/public-housing/apply", badge: "New" },
    { icon: Calendar, label: "Upcoming Events", href: "/news", badge: "3" },
    { icon: AlertCircle, label: "Program Updates", href: "/condo-program", badge: "Important" },
    { icon: TrendingUp, label: "Housing Statistics", href: "/about", badge: null },
  ];

  const recentNews = [
    { title: "Section 8 Waiting List Opens", date: "Jan 10, 2024", href: "/news/section-8-waiting-list" },
    { title: "New Affordable Housing Initiative", date: "Jan 15, 2024", href: "/news/affordable-housing-initiative" },
    { title: "Condo Program Updates", date: "Jan 20, 2024", href: "/condo-program" },
  ];

  const quickServices = [
    { icon: Building, label: "Affordable Housing", href: "/affordable-housing-resources" },
    { icon: DollarSign, label: "Homeownership", href: "/own-your-future" },
  ];

  const resources = [
    { icon: Download, label: "Forms & Documents", href: "/more/forms" },
    { icon: HelpCircle, label: "FAQs", href: "/more/faqs" },
    { icon: FileText, label: "Report Fraud", href: "/more/fraud" },
  ];

  // Calculate header + nav height for sticky positioning and update on mount/resize
  useEffect(() => {
    const updateTopOffset = () => {
      const header = document.querySelector('header');
      const nav = document.querySelector('nav');
      if (header && nav && sidebarRef.current) {
        const headerHeight = header.getBoundingClientRect().height;
        const navHeight = nav.getBoundingClientRect().height;
        const totalHeight = headerHeight + navHeight;
        sidebarRef.current.style.top = `${totalHeight}px`;
        sidebarRef.current.style.height = `calc(100vh - ${totalHeight}px)`;
        sidebarRef.current.style.maxHeight = `calc(100vh - ${totalHeight}px)`;
      }
    };
    
    // Update on mount and resize
    updateTopOffset();
    const resizeObserver = new ResizeObserver(updateTopOffset);
    if (sidebarRef.current) {
      const header = document.querySelector('header');
      const nav = document.querySelector('nav');
      if (header) resizeObserver.observe(header);
      if (nav) resizeObserver.observe(nav);
    }
    
    window.addEventListener('resize', updateTopOffset);
    return () => {
      window.removeEventListener('resize', updateTopOffset);
      resizeObserver.disconnect();
    };
  }, []);


  return (
    <aside 
      ref={sidebarRef}
      className="w-80 bg-gradient-to-b from-muted/40 to-background border-l border-border/50 hidden xl:block shadow-lg flex flex-col overflow-hidden flex-shrink-0 fixed right-0"
      style={{ top: '196px', height: 'calc(100vh - 196px)', margin: 0, padding: 0 }}
    >
      <ScrollArea ref={scrollAreaRef} className="h-full">
        <div className="p-5 space-y-5">
          {/* Director's Message - At Top */}
          <Card 
            className="bg-gradient-to-br from-primary/10 via-primary/5 to-primary/10 border-primary/30 shadow-lg overflow-hidden transition-all duration-700 ease-in-out hover:shadow-xl rounded-xl"
            onMouseEnter={() => setDirectorHovered(true)}
            onMouseLeave={() => setDirectorHovered(false)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary/30 to-primary/20 flex items-center justify-center ring-2 ring-primary/30 flex-shrink-0 shadow-lg">
                  <User className="text-primary" size={28} strokeWidth={2} />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <CardTitle className="text-lg font-bold truncate">Director's Message</CardTitle>
                  <CardDescription className="text-xs font-medium">Nathan Kogon, Director</CardDescription>
                </div>
              </div>
            </CardHeader>
            <div
              className={`overflow-hidden transition-all duration-700 ease-in-out ${
                directorExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <CardContent className="pt-0 pb-4 px-6">
                <p className="text-sm text-muted-foreground leading-relaxed italic border-l-4 border-primary/40 pl-4 py-2 bg-primary/5 rounded-r-lg">
                  "Miami-Dade County is committed to providing safe, affordable housing opportunities 
                  for all residents. Our programs support families, seniors, and individuals in need, 
                  ensuring everyone has access to quality housing in our vibrant community."
                </p>
                <Link 
                  to="/about" 
                  className="text-primary text-xs font-semibold mt-4 inline-flex items-center gap-1 hover:underline group"
                >
                  Learn more about our mission
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </Link>
              </CardContent>
            </div>
          </Card>

          {/* Important Messages - Enhanced Design */}
          <Card 
            className="bg-gradient-to-br from-amber-50 via-amber-100/70 to-amber-50 dark:from-amber-950/60 dark:via-amber-900/50 dark:to-amber-950/60 border-2 border-amber-400/60 dark:border-amber-700/60 shadow-2xl transition-all duration-700 ease-in-out rounded-xl overflow-hidden backdrop-blur-sm hover:border-amber-500/80 dark:hover:border-amber-600/80"
            onMouseEnter={() => setImportantHovered(true)}
            onMouseLeave={() => setImportantHovered(false)}
          >
            <CardHeader className="pb-3 cursor-pointer bg-gradient-to-r from-amber-100/40 via-amber-50/20 to-transparent dark:from-amber-900/30 dark:via-amber-950/20 rounded-t-xl">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400/90 to-amber-500/70 dark:from-amber-700/80 dark:to-amber-800/70 flex items-center justify-center shadow-xl ring-2 ring-amber-400/50 dark:ring-amber-600/50">
                  <Megaphone className="text-white dark:text-amber-100" size={22} strokeWidth={2.5} fill="currentColor" fillOpacity={0.3} />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-base font-bold text-amber-900 dark:text-amber-100">Important Messages</CardTitle>
                  {!importantExpanded && (
                    <p className="text-xs text-amber-700/70 dark:text-amber-400/70 mt-1 font-medium italic animate-pulse">Hover to view details</p>
                  )}
                </div>
              </div>
            </CardHeader>
            <div className={`overflow-hidden transition-all duration-700 ease-in-out ${importantExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
              <CardContent className="space-y-3 px-4 pb-4 pt-3">
                {importantMessages.map((message, index) => (
                  <div 
                    key={index} 
                    className="p-4 rounded-xl bg-gradient-to-r from-amber-100/60 via-amber-50/40 to-amber-100/30 dark:from-amber-900/50 dark:via-amber-950/40 dark:to-amber-900/30 border-l-4 border-amber-500 shadow-lg hover:shadow-xl hover:bg-amber-100/80 dark:hover:bg-amber-900/60 transition-all duration-300 transform hover:scale-[1.02] hover:translate-x-1"
                  >
                    <p className="text-xs text-amber-900 dark:text-amber-100 leading-relaxed font-medium">
                      {message.text}{" "}
                      <Link 
                        to={message.href} 
                        className="font-bold hover:underline inline-flex items-center gap-1.5 text-amber-800 dark:text-amber-200 hover:text-amber-900 dark:hover:text-amber-100 transition-colors px-1.5 py-0.5 rounded hover:bg-amber-200/50 dark:hover:bg-amber-800/30"
                      >
                        {message.linkText}
                        <ExternalLink size={11} className="hover:scale-110 transition-transform" />
                      </Link>
                      {message.suffix && ` ${message.suffix}`}
                    </p>
                  </div>
                ))}
              </CardContent>
            </div>
          </Card>

          {/* Quick Services */}
          <Card className="shadow-md border-primary/10 hover:shadow-lg transition-shadow rounded-xl">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shadow-sm">
                  <Building className="text-primary" size={18} />
                </div>
                <CardTitle className="text-base font-bold">Quick Services</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {quickServices.map((service, index) => (
                <Link
                  key={index}
                  to={service.href}
                  className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-primary/5 transition-all duration-200 group border-l-2 border-transparent hover:border-primary"
                >
                  <service.icon className="text-primary group-hover:scale-110 transition-transform" size={18} />
                  <span className="text-sm font-medium group-hover:text-primary transition-colors flex-1">
                    {service.label}
                  </span>
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* Quick Navigation */}
          <Card className="shadow-md border-primary/10 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shadow-sm">
                  <TrendingUp className="text-primary" size={18} />
                </div>
                <CardTitle className="text-base font-bold">Quick Navigation</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {quickLinks.map((link, index) => (
                <Link
                  key={index}
                  to={link.href}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-primary/5 transition-all duration-200 group border-l-2 border-transparent hover:border-primary"
                >
                  <div className="flex items-center gap-3">
                    <link.icon className="text-primary group-hover:scale-110 transition-transform" size={18} />
                    <span className="text-sm font-medium group-hover:text-primary transition-colors">
                      {link.label}
                    </span>
                  </div>
                  {link.badge && (
                    <Badge 
                      variant={link.badge === "Important" ? "destructive" : "default"}
                      className="text-xs px-2 py-0.5 shadow-sm"
                    >
                      {link.badge}
                    </Badge>
                  )}
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* Resources */}
          <Card className="shadow-md border-primary/10 hover:shadow-lg transition-shadow rounded-xl">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shadow-sm">
                  <Download className="text-primary" size={18} />
                </div>
                <CardTitle className="text-base font-bold">Resources</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {resources.map((resource, index) => (
                <Link
                  key={index}
                  to={resource.href}
                  className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-primary/5 transition-all duration-200 group border-l-2 border-transparent hover:border-primary"
                >
                  <resource.icon className="text-primary group-hover:scale-110 transition-transform" size={18} />
                  <span className="text-sm font-medium group-hover:text-primary transition-colors">
                    {resource.label}
                  </span>
                </Link>
              ))}
            </CardContent>
          </Card>

          {/* News Feed */}
          <Card className="shadow-md border-primary/10 hover:shadow-lg transition-shadow rounded-xl">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shadow-sm">
                  <Bell className="text-primary" size={18} />
                </div>
                <CardTitle className="text-base font-bold">Recent Updates</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {recentNews.map((news, index) => (
                <Link
                  key={index}
                  to={news.href}
                  className="block p-2.5 rounded-lg hover:bg-primary/5 transition-all duration-200 group border-l-2 border-transparent hover:border-primary"
                >
                  <h4 className="text-sm font-semibold mb-1 group-hover:text-primary transition-colors line-clamp-2">
                    {news.title}
                  </h4>
                  <p className="text-xs text-muted-foreground">{news.date}</p>
                </Link>
              ))}
              <Link 
                to="/news"
                className="text-primary text-xs font-semibold mt-3 inline-flex items-center gap-1 hover:underline group"
              >
                View all news
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card className="shadow-md border-primary/10 bg-gradient-to-br from-primary/5 to-primary/10 hover:shadow-lg transition-shadow rounded-xl">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center shadow-sm">
                  <Phone className="text-primary" size={18} />
                </div>
                <CardTitle className="text-base font-bold">Contact Us</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2 p-2 rounded-lg hover:bg-primary/5 transition-colors">
                <Phone className="text-primary mt-0.5 flex-shrink-0" size={16} />
                <a href="tel:786-469-4100" className="text-foreground hover:text-primary transition-colors">
                  786-469-4100
                </a>
              </div>
              <div className="flex items-start gap-2 p-2 rounded-lg hover:bg-primary/5 transition-colors">
                <Mail className="text-primary mt-0.5 flex-shrink-0" size={16} />
                <a href="mailto:hcd@miamidade.gov" className="text-foreground hover:text-primary transition-colors break-all">
                  hcd@miamidade.gov
                </a>
              </div>
              <div className="flex items-start gap-2 p-2 rounded-lg hover:bg-primary/5 transition-colors">
                <MapPin className="text-primary mt-0.5 flex-shrink-0" size={16} />
                <span className="text-muted-foreground">
                  701 NW 1st Court, 16th Floor<br />
                  Miami, FL 33136
                </span>
              </div>
              <div className="flex items-start gap-2 p-2 rounded-lg hover:bg-primary/5 transition-colors">
                <Clock className="text-primary mt-0.5 flex-shrink-0" size={16} />
                <span className="text-muted-foreground">
                  Mon-Fri: 8:00 AM - 5:00 PM
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </aside>
  );
};

export default Sidebar;
