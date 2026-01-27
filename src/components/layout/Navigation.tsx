import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";

const navItems = [
  {
    label: "Public Housing",
    href: "/public-housing",
    submenu: [
      { label: "Apply for Housing", href: "/public-housing/apply" },
      { label: "Eligibility", href: "/public-housing/eligibility" },
      { label: "Locations", href: "/public-housing/locations" },
      { label: "Pay Rent", href: "/public-housing/pay-rent" },
    ],
  },
  {
    label: "Section 8",
    href: "/section-8",
    submenu: [
      { label: "Housing Choice Voucher", href: "/section-8/voucher" },
      { label: "Application Status", href: "/section-8/status" },
      { label: "Landlord Resources", href: "/section-8/landlords" },
    ],
  },
  {
    label: "Own Your Future",
    href: "/own-your-future",
    submenu: [
      { label: "Homebuyer Programs", href: "/own-your-future/homebuyer" },
      { label: "Financial Counseling", href: "/own-your-future/counseling" },
      { label: "Down Payment Assistance", href: "/own-your-future/assistance" },
    ],
  },
  {
    label: "Development",
    href: "/development",
    submenu: [
      { label: "Affordable Housing Development", href: "/development/affordable" },
      { label: "Funding Opportunities", href: "/development/funding" },
      { label: "Projects", href: "/development/projects" },
    ],
  },
  {
    label: "News & Events",
    href: "/news",
  },
  {
    label: "Resources",
    href: "#",
    submenu: [
      { label: "Forms & Documents", href: "/more/forms" },
      { label: "FAQs", href: "/more/faqs" },
      { label: "Report Fraud", href: "/more/fraud" },
      { label: "Affordable Housing Resources", href: "/affordable-housing-resources" },
    ],
  },
  {
    label: "About Us",
    href: "/about",
    submenu: [
      { label: "Mission & Vision", href: "/about/mission" },
      { label: "Leadership", href: "/about/leadership" },
      { label: "Contact Us", href: "/about/contact" },
    ],
  },
];

const Navigation = () => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const location = useLocation();

  // Group navigation items for better organization
  const primaryNav = navItems.slice(0, 4); // Public Housing, Section 8, Own Your Future, Development
  const secondaryNav = navItems.slice(4); // News, Resources, About Us

  // Handle click to toggle dropdown
  const handleMenuClick = (e: React.MouseEvent, label: string) => {
    e.preventDefault();
    e.stopPropagation();
    // Toggle dropdown - if already open, close it; otherwise open it
    setOpenDropdown((current) => (current === label ? null : label));
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      // Check if click is outside navigation
      if (!target.closest('nav')) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  return (
    <nav className="bg-nav text-nav-foreground sticky top-0 z-50 shadow-lg border-b border-nav-hover/20" style={{ height: 'var(--nav-height, auto)' }}>
      <div className="gov-container">
        <div className="flex items-center justify-between w-full">
          {/* Primary Navigation */}
          <ul className="flex items-center">
            {primaryNav.map((item) => (
              <li
                key={item.label}
                className="relative"
              >
                {item.href === "#" && item.submenu ? (
                  <button
                    onClick={(e) => handleMenuClick(e, item.label)}
                    className={`flex items-center gap-1.5 px-5 py-4 font-semibold text-sm hover:bg-nav-hover transition-all duration-200 border-b-2 border-transparent hover:border-primary/50 cursor-pointer w-full text-left rounded-t-lg ${
                      openDropdown === item.label ? "bg-nav-hover border-primary/50 shadow-inner" : ""
                    }`}
                  >
                    {item.label}
                    {item.submenu && <ChevronDown size={14} className={`transition-transform duration-300 ml-auto ${openDropdown === item.label ? 'rotate-180' : ''}`} />}
                  </button>
                ) : item.submenu ? (
                  <button
                    onClick={(e) => handleMenuClick(e, item.label)}
                    className={`flex items-center gap-1.5 px-5 py-4 font-semibold text-sm hover:bg-nav-hover transition-all duration-200 border-b-2 border-transparent hover:border-primary/50 w-full text-left rounded-t-lg ${
                      openDropdown === item.label ? "bg-nav-hover border-primary/50 shadow-inner" : location.pathname.startsWith(item.href) ? "bg-nav-hover border-primary" : ""
                    }`}
                  >
                    {item.label}
                    {item.submenu && <ChevronDown size={14} className={`transition-transform duration-300 ml-auto ${openDropdown === item.label ? 'rotate-180' : ''}`} />}
                  </button>
                ) : (
                  <Link
                    to={item.href}
                    className={`flex items-center gap-1.5 px-5 py-4 font-semibold text-sm hover:bg-nav-hover transition-all duration-200 border-b-2 border-transparent hover:border-primary/50 ${
                      location.pathname.startsWith(item.href) ? "bg-nav-hover border-primary" : ""
                    }`}
                  >
                    {item.label}
                  </Link>
                )}

              {item.submenu && openDropdown === item.label && (
                <ul 
                  className="absolute top-full left-0 bg-white dark:bg-gray-900 text-card-foreground min-w-72 shadow-2xl rounded-xl border border-border/50 z-50 mt-2 overflow-hidden backdrop-blur-sm"
                  style={{ 
                    animation: 'slideDown 0.3s ease-out',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {item.submenu.map((subitem) => (
                    <li key={subitem.label} className="relative">
                      <Link
                        to={subitem.href}
                        onClick={() => setOpenDropdown(null)}
                        className="block px-6 py-3.5 hover:bg-gradient-to-r hover:from-primary/10 hover:to-primary/5 hover:text-primary transition-all duration-200 text-sm border-b border-border/30 last:border-b-0 hover:pl-7 font-medium group relative"
                      >
                        <span className="group-hover:translate-x-1 inline-block transition-transform relative z-10">{subitem.label}</span>
                        <span className="absolute left-0 top-0 bottom-0 w-1 bg-primary opacity-0 group-hover:opacity-100 transition-opacity duration-200"></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              </li>
            ))}
          </ul>

          {/* Secondary Navigation */}
          <ul className="flex items-center border-l border-nav-hover/20 pl-2">
            {secondaryNav.map((item) => (
              <li
                key={item.label}
                className="relative"
              >
                {item.href === "#" && item.submenu ? (
                  <button
                    onClick={(e) => handleMenuClick(e, item.label)}
                    className={`flex items-center gap-1.5 px-4 py-4 font-medium text-sm hover:bg-nav-hover/80 transition-all duration-200 cursor-pointer w-full text-left rounded-t-lg ${
                      openDropdown === item.label ? "bg-nav-hover/50 shadow-inner" : ""
                    }`}
                  >
                    {item.label}
                    {item.submenu && <ChevronDown size={12} className={`transition-transform duration-300 ml-auto ${openDropdown === item.label ? 'rotate-180' : ''}`} />}
                  </button>
                ) : item.submenu ? (
                  <button
                    onClick={(e) => handleMenuClick(e, item.label)}
                    className={`flex items-center gap-1.5 px-4 py-4 font-medium text-sm hover:bg-nav-hover/80 transition-all duration-200 w-full text-left rounded-t-lg ${
                      openDropdown === item.label ? "bg-nav-hover/50 shadow-inner" : location.pathname.startsWith(item.href) ? "bg-nav-hover/50" : ""
                    }`}
                  >
                    {item.label}
                    {item.submenu && <ChevronDown size={12} className={`transition-transform duration-300 ml-auto ${openDropdown === item.label ? 'rotate-180' : ''}`} />}
                  </button>
                ) : (
                  <Link
                    to={item.href}
                    className={`flex items-center gap-1.5 px-4 py-4 font-medium text-sm hover:bg-nav-hover/80 transition-all duration-200 ${
                      location.pathname.startsWith(item.href) ? "bg-nav-hover/50" : ""
                    }`}
                  >
                    {item.label}
                  </Link>
                )}

                {item.submenu && openDropdown === item.label && (
                  <ul 
                    className="absolute top-full left-0 bg-white dark:bg-gray-900 text-card-foreground min-w-64 shadow-2xl rounded-xl border border-border/50 z-50 mt-2 overflow-hidden backdrop-blur-sm"
                    style={{ 
                      animation: 'slideDown 0.3s ease-out',
                      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {item.submenu.map((subitem) => (
                      <li key={subitem.label} className="relative">
                        <Link
                          to={subitem.href}
                          onClick={() => setOpenDropdown(null)}
                          className="block px-6 py-3.5 hover:bg-gradient-to-r hover:from-primary/10 hover:to-primary/5 hover:text-primary transition-all duration-200 text-sm border-b border-border/30 last:border-b-0 hover:pl-7 font-medium group relative"
                        >
                          <span className="group-hover:translate-x-1 inline-block transition-transform relative z-10">{subitem.label}</span>
                          <span className="absolute left-0 top-0 bottom-0 w-1 bg-primary opacity-0 group-hover:opacity-100 transition-opacity duration-200"></span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
