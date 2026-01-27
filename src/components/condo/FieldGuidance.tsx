import { useEffect, useState, useRef } from "react";
import { ArrowDown, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface FieldGuidanceProps {
  fieldId: string;
  isRequired: boolean;
  isEmpty: boolean;
  message?: string;
}

export const FieldGuidance = ({ fieldId, isRequired, isEmpty, message }: FieldGuidanceProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const guidanceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isEmpty && isRequired) {
      const field = document.getElementById(fieldId);
      if (field) {
        // Find the parent container with 'relative' class
        let parent = field.closest('.relative');
        if (!parent) {
          // If no relative parent, use the field's parent
          parent = field.parentElement;
        }
        
        if (parent && guidanceRef.current) {
          const fieldRect = field.getBoundingClientRect();
          const parentRect = parent.getBoundingClientRect();
          
          // Position relative to the parent container
          guidanceRef.current.style.top = `${fieldRect.bottom - parentRect.top + 8}px`;
          guidanceRef.current.style.left = `${fieldRect.left - parentRect.left}px`;
          setIsVisible(true);
        }
      }
    } else {
      setIsVisible(false);
    }
  }, [isEmpty, isRequired, fieldId]);

  if (!isVisible) return null;

  return (
    <div
      ref={guidanceRef}
      className={cn(
        "absolute z-50 flex items-center gap-2",
        "bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 rounded-lg px-3 py-2 shadow-lg",
        "animate-in fade-in slide-in-from-top-2 duration-500"
      )}
      style={{
        animation: 'fadeInSlideDown 0.5s ease-out',
      }}
    >
      <ArrowDown className="h-4 w-4 text-amber-600 dark:text-amber-400 animate-bounce" />
      <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
      <span className="text-xs font-medium text-amber-900 dark:text-amber-100 whitespace-nowrap">
        {message || "Please fill in this required field"}
      </span>
    </div>
  );
};
