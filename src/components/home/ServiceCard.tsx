import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";

interface ServiceCardProps {
  image: string;
  title: string;
  description: string;
  href: string;
  ctaText?: string;
  highlight?: boolean;
  external?: boolean;
}

const ServiceCard = ({ image, title, description, href, ctaText = "Learn more", highlight = false, external = false }: ServiceCardProps) => {
  return (
    <div className={`gov-card group hover-lift flex flex-col h-full relative overflow-hidden ${highlight ? 'border-l-4 border-l-[#78be20] bg-gradient-to-br from-[#fcfdfc] to-[#f0f7f0] ring-2 ring-[#78be20]/20' : ''}`}>
      <div className="aspect-video overflow-hidden relative h-44 flex-shrink-0">
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent z-10" />
        <img 
          src={image} 
          alt={title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {highlight && (
          <div className="absolute top-2 right-2 z-20 bg-[#78be20] text-white px-2 py-0.5 rounded-full text-xs font-bold">
            Featured
          </div>
        )}
      </div>
      <div className="flex-1 p-5 flex flex-col justify-center">
        <h3 className="font-heading font-bold text-lg text-foreground group-hover:text-primary transition-all duration-200 line-clamp-2 text-center">
          {external ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{title}</a>
          ) : (
            <Link to={href} className="hover:text-primary">{title}</Link>
          )}
        </h3>
      </div>
      
      {/* Hover Overlay with Description */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/90 to-primary/95 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-30 flex flex-col p-5">
        <h3 className="font-heading font-bold text-xl text-white mb-4 line-clamp-2">
          {title}
        </h3>
        <p className="text-white/90 text-base leading-relaxed mb-4 flex-grow line-clamp-5">
          {description}
        </p>
        <div className="mt-auto">
          {external ? (
            <a 
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-white font-semibold text-sm hover:underline group-hover:gap-3 transition-all bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg"
            >
              {ctaText}
              <ExternalLink size={16} className="group-hover:translate-x-1 group-hover:scale-110 transition-transform" />
            </a>
          ) : (
            <Link 
              to={href} 
              className="inline-flex items-center gap-2 text-white font-semibold text-sm hover:underline group-hover:gap-3 transition-all bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg"
            >
              {ctaText}
              <ArrowRight size={16} className="group-hover:translate-x-1 group-hover:scale-110 transition-transform" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceCard;
