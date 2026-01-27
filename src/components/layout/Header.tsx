import { Search, User, Menu, X, Facebook, Twitter } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const Header = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-header text-header-foreground" style={{ height: 'var(--header-height, auto)' }}>
      {/* Top utility bar - removed, login moved to main header */}

      {/* Main header */}
      <div className="bg-gradient-to-r from-header-bg to-header-bg/95 shadow-lg">
        <div className="gov-container flex justify-between items-center py-4">
          <Link to="/" className="flex items-center gap-3 group hover:opacity-90 transition-opacity">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <span className="text-xl font-bold">MD</span>
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold font-heading">MIAMI-DADE COUNTY</h1>
              <p className="text-xs text-header-foreground/80">Florida</p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className={`${searchOpen ? 'flex' : 'hidden'} md:flex items-center gap-2`}>
              <Input
                type="search"
                placeholder="Search..."
                className="w-48 lg:w-64 bg-header-foreground/10 border-header-foreground/20 text-header-foreground placeholder:text-header-foreground/60"
              />
              <Button variant="ghost" size="icon" className="text-header-foreground">
                <Search size={20} />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-header-foreground"
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <Search size={20} />
            </Button>

            {/* Login */}
            <Link to="#" className="hover:opacity-90 transition-opacity flex items-center gap-1.5 px-3 py-2 rounded hover:bg-header-foreground/10">
              <User size={18} />
              <span className="hidden sm:inline text-sm font-medium">Login</span>
            </Link>

            {/* Mobile menu toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-header-foreground"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </Button>
          </div>
        </div>
      </div>


      {/* Department Title */}
      <div className="bg-gradient-to-r from-secondary to-secondary/90 py-4 shadow-md">
        <div className="gov-container flex items-center justify-between">
          <Link 
            to="/" 
            className="text-xl md:text-2xl font-bold font-heading cursor-pointer inline-block transition-transform duration-200 hover:translate-x-1" 
            style={{ color: 'inherit', textDecoration: 'none' }}
          >
            Public Housing and Community Development
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-sm text-header-foreground/80 font-medium hidden sm:inline">Share:</span>
            <a 
              href="#" 
              className="w-9 h-9 bg-[#1877F2] rounded-lg flex items-center justify-center text-white hover:opacity-90 hover:scale-110 transition-transform shadow-md"
              title="Share on Facebook"
            >
              <Facebook size={16} />
            </a>
            <a 
              href="#" 
              className="w-9 h-9 bg-foreground rounded-lg flex items-center justify-center text-background hover:opacity-90 hover:scale-110 transition-transform shadow-md"
              title="Share on X"
            >
              <Twitter size={16} />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
