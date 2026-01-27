import { Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

const Breadcrumb = ({ items }: BreadcrumbProps) => {
  return (
    <nav className="bg-muted py-3 border-b border-border">
      <div className="gov-container">
        <ol className="flex items-center flex-wrap gap-2 text-sm">
          <li>
            <Link to="/" className="flex items-center text-primary hover:underline">
              <Home size={14} className="mr-1" />
              Home
            </Link>
          </li>
          {items.map((item, index) => (
            <li key={index} className="flex items-center gap-2">
              <ChevronRight size={14} className="text-muted-foreground" />
              {item.href ? (
                <Link to={item.href} className="text-primary hover:underline">
                  {item.label}
                </Link>
              ) : (
                <span className="text-muted-foreground">{item.label}</span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
};

export default Breadcrumb;
