import { Link } from "react-router-dom";
import { Calendar } from "lucide-react";

interface NewsCardProps {
  image: string;
  title: string;
  date: string;
  excerpt: string;
  href: string;
}

const NewsCard = ({ image, title, date, excerpt, href }: NewsCardProps) => {
  return (
    <div className="gov-card group flex flex-col hover-lift h-full relative overflow-hidden">
      <div className="aspect-video overflow-hidden relative h-40 flex-shrink-0">
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent z-10" />
        <img 
          src={image} 
          alt={title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
      </div>
      <div className="flex-1 p-4 flex flex-col justify-center">
        <div className="flex items-center gap-1.5 text-muted-foreground text-xs mb-2">
          <Calendar size={12} className="text-primary" />
          <span>{date}</span>
        </div>
        <h3 className="font-heading font-bold text-base text-foreground group-hover:text-primary transition-colors line-clamp-2">
          <Link to={href} className="hover:text-primary">{title}</Link>
        </h3>
      </div>
      
      {/* Hover Overlay with Description */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/90 to-primary/95 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-30 flex flex-col p-4">
        <div className="flex items-center gap-1.5 text-white/80 text-xs mb-2">
          <Calendar size={12} className="text-white" />
          <span>{date}</span>
        </div>
        <h3 className="font-heading font-bold text-lg text-white mb-3 line-clamp-2">
          {title}
        </h3>
        <p className="text-white/90 text-sm leading-relaxed mb-3 flex-grow line-clamp-4">
          {excerpt}
        </p>
        <Link 
          to={href} 
          className="inline-flex items-center gap-1.5 text-white font-semibold text-xs hover:underline group-hover:gap-2 transition-all bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg mt-auto"
        >
          Read more
          <span className="group-hover:translate-x-1 transition-transform">→</span>
        </Link>
      </div>
    </div>
  );
};

export default NewsCard;
