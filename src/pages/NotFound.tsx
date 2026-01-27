import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import Layout from "@/components/layout/Layout";
import { Link } from "react-router-dom";
import { Home, Search } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <Layout>
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center px-4">
          <h1 className="text-8xl font-bold text-primary mb-4">404</h1>
          <h2 className="text-3xl font-heading font-bold text-foreground mb-4">
            Page Not Found
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-md mx-auto">
            The page you're looking for doesn't exist or has been moved. 
            Please check the URL or use the navigation to find what you need.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 gov-button-primary"
            >
              <Home size={18} />
              Go to Homepage
            </Link>
            <Link 
              to="/more/faqs" 
              className="inline-flex items-center gap-2 border border-primary text-primary px-6 py-2 rounded font-semibold hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              <Search size={18} />
              Search FAQs
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default NotFound;
