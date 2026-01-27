import { Link } from "react-router-dom";
import { ArrowRight, LucideIcon } from "lucide-react";

interface SectionItem {
  title: string;
  href: string;
}

interface SectionBlockProps {
  title: string;
  icon?: LucideIcon;
  items: SectionItem[];
  viewAllHref?: string;
}

const SectionBlock = ({ title, icon: Icon, items, viewAllHref }: SectionBlockProps) => {
  return (
    <div className="bg-card rounded-lg shadow-md p-5 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-border/50 group h-full flex flex-col">
      <div className="flex items-center gap-2.5 mb-3 pb-2.5 border-b-2 border-primary group-hover:border-primary/80 transition-colors">
        {Icon && <Icon size={20} className="text-primary group-hover:scale-110 transition-transform flex-shrink-0" />}
        <h3 className="font-heading font-bold text-base group-hover:text-primary transition-colors line-clamp-2">{title}</h3>
      </div>
      <ul className="space-y-1.5 flex-grow">
        {items.slice(0, 4).map((item, index) => (
          <li key={index} className="group/item">
            <Link 
              to={item.href}
              className="flex items-center gap-2 text-muted-foreground hover:text-primary py-1.5 px-2 rounded hover:bg-primary/5 transition-all duration-200 group-hover/item:translate-x-1 text-sm"
            >
              <ArrowRight size={12} className="opacity-0 group-hover/item:opacity-100 transition-opacity flex-shrink-0" />
              <span className="line-clamp-1">{item.title}</span>
            </Link>
          </li>
        ))}
      </ul>
      {viewAllHref && (
        <Link 
          to={viewAllHref}
          className="inline-flex items-center gap-2 mt-4 text-xs font-semibold text-primary hover:underline group-hover:gap-3 transition-all"
        >
          View all
          <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      )}
    </div>
  );
};

export default SectionBlock;
