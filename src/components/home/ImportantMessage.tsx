import { AlertCircle, ExternalLink, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const ImportantMessage = () => {
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setIsOpen(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const messages = [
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

  return (
    <div className="gov-alert-box backdrop-blur-sm">
      <div className="gov-container">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-between w-full text-left gap-3 hover:opacity-90 transition-opacity"
        >
          <div className="flex items-center gap-3">
            <AlertCircle size={24} className="flex-shrink-0 animate-pulse" />
            <h3 className="font-bold text-lg font-heading">Important Message</h3>
          </div>
          <ChevronDown 
            size={20} 
            className={`flex-shrink-0 transition-all duration-300 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
        
        <div
          className={`overflow-hidden transition-all duration-500 ease-in-out ${
            isOpen ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0 mt-0'
          }`}
        >
          <ul className="space-y-3 pl-9 animate-in fade-in slide-in-from-top-4 duration-500">
            {messages.map((message, index) => (
              <li 
                key={index} 
                className="flex items-start gap-2 group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <span className="text-accent text-xl leading-none mt-1 group-hover:scale-125 transition-transform">•</span>
                <p className="text-sm leading-relaxed">
                  {message.text}{" "}
                  <Link 
                    to={message.href} 
                    className="underline hover:no-underline inline-flex items-center gap-1 font-semibold hover:text-accent transition-colors"
                  >
                    {message.linkText}
                    <ExternalLink size={12} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                  {message.suffix && ` ${message.suffix}`}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ImportantMessage;
