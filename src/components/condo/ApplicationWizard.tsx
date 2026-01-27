import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/condo/LanguageSelector";
import { generateFilledPDF, printPDF, downloadPDF } from "@/services/pdfGenerator";
import Layout from "@/components/layout/Layout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { ArrowLeft, ArrowRight, Save, Plus, Trash2, CheckCircle2, Printer, AlertCircle, CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { getGuidance, identifyMissingFields, trackUserAction, UserContext } from "@/services/azureAIAgent";
import { formatPhoneNumber, isValidPhoneNumber, isValidEmail, isValidZipCode, validateCityState, validateAddress, isValidBankAccountNumber, type AddressValidationResult } from "@/utils/validation";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { getConfirmationNumber, generateConfirmationNumber, saveConfirmationNumber } from "@/utils/confirmationNumber";

// Application steps based on the official PDF form structure
const STEPS = [
  "applicant",      // Applicant Information, Household Roster, Demographics
  "employment",     // Employment Information (for all 18+)
  "financials",     // Household Income, Assets and Asset Income, Liabilities (consolidated)
  "property",     // Property & HOA Information, Insurance, Liens, etc.
  "scope",        // Scope of Work description
  "signatures",   // All signatures and consents
];

interface EligibilityData {
  householdSize: number;
  annualIncome: number;
  primaryResidence: string;
  homestead: string;
  investment: string;
}

interface ApplicationWizardProps {
  onBack: () => void;
  eligibilityData?: EligibilityData | null;
}

const ApplicationWizard = ({ onBack, eligibilityData }: ApplicationWizardProps) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [familySubStep, setFamilySubStep] = useState(1); // Sub-steps within Step 1 (Family): 1=Name, 2=Address, 3=Employment, 4=Household Size, 5=Household Roster, 6=Household Employment
  const [currentHouseholdMemberIndex, setCurrentHouseholdMemberIndex] = useState(0); // For iterating through household members
  const { toast } = useToast();
  const { t, language } = useLanguage();
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [guidance, setGuidance] = useState<string>("");
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [showEmploymentGuidance, setShowEmploymentGuidance] = useState(false);
  const lastApplicantNameRef = useRef<string>("");
  const [addressValidationResult, setAddressValidationResult] = useState<AddressValidationResult | null>(null);
  const [showAddressSuggestion, setShowAddressSuggestion] = useState(false);
  const [suggestedAddress, setSuggestedAddress] = useState<AddressValidationResult['suggestedAddress'] | null>(null);
  const [validationErrors, setValidationErrors] = useState<{
    city?: string;
    zipCode?: string;
    phone?: string;
    email?: string;
  }>({});
  const [birthDateErrors, setBirthDateErrors] = useState<Record<string, string>>({});
  const [calendarOpen, setCalendarOpen] = useState<Record<string, boolean>>({});
  const [birthDateInputs, setBirthDateInputs] = useState<Record<string, string>>({});
  
  // Household member interface
  interface HouseholdMember {
    id: string;
    name: string;
    birthDate: string;
    age: string;
    relationship: string;
    last4SSN: string;
  }

  // Load saved data from localStorage
  const loadSavedData = () => {
    try {
      const saved = localStorage.getItem('condo_application_data');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error loading saved data:', error);
    }
    return null;
  };

  // Save data to localStorage
  const saveData = (data: any) => {
    try {
      // Ensure confirmation number exists (generate if it doesn't)
      let confirmationNumber = getConfirmationNumber();
      if (!confirmationNumber) {
        confirmationNumber = generateConfirmationNumber();
        saveConfirmationNumber(confirmationNumber);
      }
      
      localStorage.setItem('condo_application_data', JSON.stringify(data));
      localStorage.setItem('condo_application_last_saved', new Date().toISOString());
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  // Load completed steps from localStorage
  const loadCompletedSteps = () => {
    try {
      const saved = localStorage.getItem('condo_application_completed_steps');
      if (saved) {
        return new Set(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading completed steps:', error);
    }
    return new Set<number>();
  };

  // Save completed steps
  const saveCompletedSteps = (steps: Set<number>) => {
    try {
      localStorage.setItem('condo_application_completed_steps', JSON.stringify(Array.from(steps)));
    } catch (error) {
      console.error('Error saving completed steps:', error);
    }
  };

  // Employment interface
  interface Employment {
    id: string;
    employeeName: string;
    employerName: string;
    position: string;
    employerAddress: string;
    employerPhone: string;
    timeEmployed: string; // e.g., "2.5" for 2 years 6 months
    employmentType: string; // e.g., "Full-time", "Part-time", "Contract", "Temporary", "Other"
    payRate: string;
    payFrequency: string; // e.g., "Hourly", "Weekly", "Bi-weekly", "Monthly", "Annual"
    annualIncome: string;
    noPreviousHistory?: boolean; // For previous employment - indicates no previous employment history
  }

  // Initialize form data from localStorage, eligibility data, or defaults
  const savedData = loadSavedData();
  const [formData, setFormData] = useState({
    // Applicant Information - discrete fields
    applicantFirstName: savedData?.applicantFirstName || "",
    applicantMiddleName: savedData?.applicantMiddleName || "",
    applicantLastName: savedData?.applicantLastName || "",
    // Co-Applicant Information - discrete fields
    coApplicantFirstName: savedData?.coApplicantFirstName || "",
    coApplicantMiddleName: savedData?.coApplicantMiddleName || "",
    coApplicantLastName: savedData?.coApplicantLastName || "",
    // Address Information - discrete fields
    streetAddress: savedData?.streetAddress || "",
    addressLine2: savedData?.addressLine2 || "", // Apartment, suite, etc.
    city: savedData?.city || "",
    state: savedData?.state || "FL",
    zipCode: savedData?.zipCode || "",
    // Contact Information
    primaryPhone: savedData?.primaryPhone || "",
    secondaryContact: savedData?.secondaryContact || "", // More natural than "alternate phone"
    email: savedData?.email || "",
    // Household Information
    householdSize: savedData?.householdSize || (eligibilityData?.householdSize.toString() || ""),
    householdMembers: savedData?.householdMembers || [] as HouseholdMember[],
    // Demographic Information
    maritalStatus: savedData?.maritalStatus || "",
    sex: savedData?.sex || "",
    ethnicity: savedData?.ethnicity || [] as string[],
    otherEthnicity: savedData?.otherEthnicity || "",
    // Employment data: map of member ID to their employments
    employments: savedData?.employments || {} as Record<string, {
      current?: Employment;
      previous?: Employment[];
    }>,
    // Financials data (consolidated income, assets, liabilities)
    householdIncome: savedData?.householdIncome || [] as Array<{
      id: string;
      name: string;
      typeOfIncome: string;
      grossAnnualAmount: string;
    }>,
    assets: savedData?.assets || [] as Array<{
      id: string;
      typeOfAsset: string;
      assetValue: string;
      bankAccountNumber: string;
      annualAssetIncome: string;
    }>,
    liabilities: savedData?.liabilities || [] as Array<{
      id: string;
      typeCreditLoan: string;
      creditorsName: string;
      balanceOwed: string;
      monthlyPayment: string;
    }>,
    // Property Information
    ownFreeClear: savedData?.ownFreeClear || "",
    lender: savedData?.lender || "",
    loanNumber: savedData?.loanNumber || "",
    monthlyPayment: savedData?.monthlyPayment || "",
    hoaName: savedData?.hoaName || "",
    hoaMonthlyFee: savedData?.hoaMonthlyFee || "",
    hoaPhone: savedData?.hoaPhone || "",
    specialAssessmentFee: savedData?.specialAssessmentFee || "",
    hasLiens: savedData?.hasLiens || "",
    inForeclosure: savedData?.inForeclosure || "",
    forSale: savedData?.forSale || "",
    forRent: savedData?.forRent || "",
    hasHomeownersInsurance: savedData?.hasHomeownersInsurance || "",
    homeownersInsuranceCompany: savedData?.homeownersInsuranceCompany || "",
    homeownersInsurancePhone: savedData?.homeownersInsurancePhone || "",
    homeownersInsurancePolicyNumber: savedData?.homeownersInsurancePolicyNumber || "",
    hasFloodInsurance: savedData?.hasFloodInsurance || "",
    floodInsuranceCompany: savedData?.floodInsuranceCompany || "",
    floodInsurancePhone: savedData?.floodInsurancePhone || "",
    floodInsurancePolicyNumber: savedData?.floodInsurancePolicyNumber || "",
    // Scope of Work
    scopeOfWork: savedData?.scopeOfWork || "",
  });

  // Auto-calculate household size based on eligibility data, applicant and co-applicant
  useEffect(() => {
    // Priority: Use eligibility data if available
    if (eligibilityData?.householdSize) {
      const size = eligibilityData.householdSize;
      setFormData(prev => {
        // Only update if size doesn't match or roster is empty
        if (prev.householdSize !== size.toString() || prev.householdMembers.length !== size) {
          const members: HouseholdMember[] = [];
          const applicantName = `${prev.applicantFirstName} ${prev.applicantMiddleName} ${prev.applicantLastName}`.trim().replace(/\s+/g, ' ');
          
          for (let i = 0; i < size; i++) {
            members.push({
              id: `member-${Date.now()}-${i}`,
              name: i === 0 && applicantName ? applicantName : "",
              birthDate: "",
              age: "",
              relationship: i === 0 ? "Self" : "",
              last4SSN: "",
            });
          }
          return {
            ...prev,
            householdSize: size.toString(),
            householdMembers: members,
          };
        }
        return prev; // No change needed
      });
      return;
    }
  }, [eligibilityData?.householdSize]); // Only depend on eligibility data to prevent loops

  // Initialize completed steps
  useEffect(() => {
    const saved = loadCompletedSteps();
    setCompletedSteps(saved);
  }, []);

  // Auto-fill household roster first row when applicant info is available (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (formData.householdMembers.length > 0 && formData.householdMembers[0]) {
        const applicantName = `${formData.applicantFirstName} ${formData.applicantMiddleName} ${formData.applicantLastName}`.trim().replace(/\s+/g, ' ');
        const firstMember = formData.householdMembers[0];
        
        // Only update if applicant name exists, is different from what we last set, and first member is empty
        if (applicantName && applicantName !== lastApplicantNameRef.current && (!firstMember.name || firstMember.name.trim() === '')) {
          lastApplicantNameRef.current = applicantName;
          
          setFormData(prev => {
            const currentFirstMember = prev.householdMembers[0];
            // Double-check to prevent unnecessary updates
            if (currentFirstMember && currentFirstMember.name === applicantName) {
              return prev; // No change needed
            }
            
            return {
              ...prev,
              householdMembers: prev.householdMembers.map((member, index) => 
                index === 0 
                  ? { ...member, name: applicantName, relationship: member.relationship || "Self" }
                  : member
              ),
            };
          });
        }
      }
    }, 500); // Debounce: wait 500ms after user stops typing

    return () => clearTimeout(timeoutId);
  }, [formData.applicantFirstName, formData.applicantMiddleName, formData.applicantLastName, formData.householdMembers.length]);

  // Ensure first member (main applicant) always has "Self" as relationship
  useEffect(() => {
    if (formData.householdMembers.length > 0) {
      const firstMember = formData.householdMembers[0];
      if (firstMember && firstMember.relationship !== "Self") {
        setFormData(prev => ({
          ...prev,
          householdMembers: prev.householdMembers.map((member, index) =>
            index === 0 ? { ...member, relationship: "Self" } : member
          ),
        }));
      }
    }
  }, [formData.householdMembers.length]); // Only check when roster size changes

  // Auto-fill co-applicant in household roster when co-applicant fields are filled
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const coApplicantName = `${formData.coApplicantFirstName} ${formData.coApplicantMiddleName} ${formData.coApplicantLastName}`.trim().replace(/\s+/g, ' ');
      
      if (coApplicantName && formData.householdMembers.length > 1) {
        // Check if second member (index 1) exists and is empty or different
        const secondMember = formData.householdMembers[1];
        if (secondMember && (!secondMember.name || secondMember.name.trim() === '' || secondMember.name !== coApplicantName)) {
          setFormData(prev => {
            // Only update if we have at least 2 members
            if (prev.householdMembers.length < 2) {
              return prev;
            }
            
            const updatedMembers = [...prev.householdMembers];
            // Update second member (index 1) with co-applicant info
            updatedMembers[1] = {
              ...updatedMembers[1],
              name: coApplicantName,
              relationship: updatedMembers[1].relationship || "Spouse" // Default to Spouse for co-applicant
            };
            
            return {
              ...prev,
              householdMembers: updatedMembers,
            };
          });
        }
      }
    }, 500); // Debounce: wait 500ms after user stops typing

    return () => clearTimeout(timeoutId);
  }, [formData.coApplicantFirstName, formData.coApplicantMiddleName, formData.coApplicantLastName, formData.householdMembers.length]);

  // Auto-save form data when it changes
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      saveData(formData);
    }, 1000); // Debounce: save 1 second after last change

    return () => clearTimeout(timeoutId);
  }, [formData]);

  // Auto-populate household income when entering step 3 (Financials)
  // NOTE: Assets section is NOT auto-populated - users enter assets manually
  useEffect(() => {
    if (currentStep === 3) {
      // Get all adults (18+) - include all adults regardless of employment status
      const adults = formData.householdMembers.filter(member => {
        const ageStr = member.age || "0";
        const yearsMatch = ageStr.match(/(\d+)\s*years?/);
        const years = yearsMatch ? parseInt(yearsMatch[1]) : 0;
        return years >= 18;
      });

      // Auto-populate household income with names of all adults
      // Assets are NOT auto-populated - users can enter whatever they want
      if (adults.length > 0) {
        setFormData(prev => {
          const existingNames = prev.householdIncome.map(entry => entry.name.trim().toLowerCase());
          const newEntries: Array<{ id: string; name: string; typeOfIncome: string; grossAnnualAmount: string }> = [];
          
          adults.forEach(member => {
            const nameLower = member.name.trim().toLowerCase();
            // Only add if name doesn't already exist in household income and name is not empty
            if (nameLower && !existingNames.includes(nameLower)) {
              newEntries.push({
                id: `income-${member.id}-${Date.now()}`,
                name: member.name,
                typeOfIncome: "",
                grossAnnualAmount: ""
              });
            }
          });

          if (newEntries.length > 0) {
            return {
              ...prev,
              householdIncome: [...prev.householdIncome, ...newEntries]
              // Assets are NOT modified here - they remain completely manual
            };
          }
          return prev;
        });
      }
    }
  }, [currentStep, formData.householdMembers]); // Run when step changes to 3 or household members change

  // Auto-update employment data when household members change
  useEffect(() => {
    if (currentStep === 2) {
      // Get all adults (18+)
      const adults = formData.householdMembers.filter(member => {
        const ageStr = member.age || "0";
        const yearsMatch = ageStr.match(/(\d+)\s*years?/);
        const years = yearsMatch ? parseInt(yearsMatch[1]) : 0;
        return years >= 18;
      });

      // Initialize employment data for new adult members
      setFormData(prev => {
        const updatedEmployments = { ...prev.employments };
        let hasChanges = false;

        adults.forEach(member => {
          if (!updatedEmployments[member.id]) {
            updatedEmployments[member.id] = {
              current: {
                id: `current-${member.id}`,
                employeeName: member.name,
                employerName: "",
                position: "",
                employerAddress: "",
                employerPhone: "",
                timeEmployed: "",
                employmentType: "",
                payRate: "",
                payFrequency: "",
                annualIncome: "",
              },
              previous: [],
            };
            hasChanges = true;
          } else if (updatedEmployments[member.id].current?.employeeName !== member.name) {
            // Update employee name if member name changed
            updatedEmployments[member.id] = {
              ...updatedEmployments[member.id],
              current: {
                ...updatedEmployments[member.id].current!,
                employeeName: member.name,
              },
            };
            hasChanges = true;
          }
        });

        // Remove employment data for members no longer in household
        Object.keys(updatedEmployments).forEach(memberId => {
          if (!adults.find(m => m.id === memberId)) {
            delete updatedEmployments[memberId];
            hasChanges = true;
          }
        });

        return hasChanges ? { ...prev, employments: updatedEmployments } : prev;
      });
    }
  }, [formData.householdMembers, currentStep]);

  // Clear employment guidance when step changes
  useEffect(() => {
    if (currentStep !== 2) {
      setShowEmploymentGuidance(false);
    }
  }, [currentStep]);

  // AI Agent: Identify missing fields and provide guidance (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const missing = identifyMissingFields(formData, currentStep);
      setMissingFields(missing);
      
      if (missing.length > 0) {
        const context: UserContext = {
          eligibilityData: eligibilityData || undefined,
          currentStep,
          completedSteps: Array.from(completedSteps),
          formData,
          missingFields: missing,
          userActions: [],
        };
        
        getGuidance(context).then((response) => {
          setGuidance(response.message);
        });
      } else {
        setGuidance("");
        // Clear employment guidance when all fields are filled
        if (currentStep === 2) {
          setShowEmploymentGuidance(false);
        }
      }
    }, 300); // Debounce: wait 300ms after last change

    return () => clearTimeout(timeoutId);
  }, [formData, currentStep, completedSteps, eligibilityData]);

  // Generate and print PDF for current step
  const handlePrintStep = async (stepNumber: number) => {
    try {
      toast({
        title: "Generating PDF...",
        description: "Please wait while we prepare your document.",
      });

      const pdfBytes = await generateFilledPDF(formData as any, language);
      
      const stepNames: Record<number, string> = {
        1: "Applicant-Information",
        2: "Employment",
        3: "Income",
        4: "Assets",
        5: "Liabilities",
        6: "Property",
        7: "Scope-of-Work",
        8: "Signatures",
      };

      const filename = `Condo-Application-${stepNames[stepNumber] || `Step-${stepNumber}`}-${language}.pdf`;
      
      // Download the PDF
      downloadPDF(pdfBytes, filename);
      
      toast({
        title: "PDF generated",
        description: "Your document has been downloaded.",
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: "Error generating PDF",
        description: error instanceof Error ? error.message : "Please try again later.",
        variant: "destructive",
      });
    }
  };

  // Generate and print complete application
  const handlePrintComplete = async () => {
    // Check if all steps are completed
    if (completedSteps.size !== STEPS.length) {
      toast({
        title: "Complete all steps first",
        description: "Please complete all steps before printing the full application.",
        variant: "destructive",
      });
      return;
    }

    try {
      toast({
        title: "Generating complete application...",
        description: "Please wait while we prepare your document.",
      });

      const pdfBytes = await generateFilledPDF(formData as any, language);
      const filename = `Condo-Special-Assessment-Application-Complete-${language}.pdf`;
      
      // Download the PDF
      downloadPDF(pdfBytes, filename);
      
      toast({
        title: "Application PDF generated",
        description: "Your complete application has been downloaded.",
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: "Error generating PDF",
        description: error instanceof Error ? error.message : "Please try again later.",
        variant: "destructive",
      });
    }
  };

  // Add household member
  const addHouseholdMember = () => {
    const newMember: HouseholdMember = {
      id: Date.now().toString(),
      name: "",
      birthDate: "",
      age: "",
      relationship: "",
      last4SSN: "",
    };
    setFormData(prev => {
      const newSize = prev.householdMembers.length + 1;
      return {
        ...prev,
        householdMembers: [...prev.householdMembers, newMember],
        householdSize: newSize.toString(),
      };
    });
  };

  // Remove household member
  const removeHouseholdMember = (id: string) => {
    setFormData(prev => {
      const newMembers = prev.householdMembers.filter(member => member.id !== id);
      const newSize = newMembers.length;
      return {
        ...prev,
        householdMembers: newMembers,
        householdSize: newSize > 0 ? newSize.toString() : "",
      };
    });
  };

  // Update household member
  const updateHouseholdMember = (id: string, field: keyof HouseholdMember, value: string) => {
    setFormData(prev => {
      // Find the index of the member being updated
      const memberIndex = prev.householdMembers.findIndex(m => m.id === id);
      const isMainApplicant = memberIndex === 0;
      
      // Prevent changing relationship for main applicant (first member)
      if (field === "relationship" && isMainApplicant) {
        return prev; // No change
      }
      
      return {
        ...prev,
        householdMembers: prev.householdMembers.map(member =>
          member.id === id ? { ...member, [field]: value } : member
        ),
      };
    });
  };

  // Update household member with multiple fields at once (for syncing age/date)
  const updateHouseholdMemberFields = (id: string, updates: Partial<HouseholdMember>) => {
    setFormData(prev => ({
      ...prev,
      householdMembers: prev.householdMembers.map(member =>
        member.id === id ? { ...member, ...updates } : member
      ),
    }));
  };

  // Calculate age in years from birth date
  const calculateAgeInYears = (birthDate: string): number => {
    if (!birthDate) return 0;
    const today = new Date();
    const birth = new Date(birthDate);
    
    let years = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      years--;
    }
    
    return years;
  };

  // Calculate age from birth date (with months)
  const calculateAge = (birthDate: string): string => {
    if (!birthDate) return "";
    const today = new Date();
    const birth = new Date(birthDate);
    
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    
    if (months < 0 || (months === 0 && today.getDate() < birth.getDate())) {
      years--;
      months += 12;
    }
    
    if (today.getDate() < birth.getDate()) {
      months--;
      if (months < 0) {
        months += 12;
        years--;
      }
    }
    
    if (years < 0) return "";
    
    if (months === 0) {
      return `${years} ${years === 1 ? 'year' : 'years'}`;
    }
    return `${years} ${years === 1 ? 'year' : 'years'} ${months} ${months === 1 ? 'month' : 'months'}`;
  };


  // Helper function to check if a field is valid/filled
  const isFieldValid = (fieldName: string): boolean => {
    if (missingFields.includes(fieldName)) return false;
    switch (fieldName) {
      case 'applicantFirstName':
        return !!formData.applicantFirstName?.trim();
      case 'applicantLastName':
        return !!formData.applicantLastName?.trim();
      case 'streetAddress':
        return !!formData.streetAddress?.trim();
      case 'city':
        return !!formData.city?.trim();
      case 'state':
        return !!formData.state?.trim();
      case 'zipCode':
        return !!formData.zipCode?.trim();
      case 'primaryPhone':
        return !!formData.primaryPhone?.trim() && isValidPhoneNumber(formData.primaryPhone);
      case 'email':
        return !!formData.email?.trim() && isValidEmail(formData.email);
      case 'householdSize':
        return !!formData.householdSize;
      default:
        return false;
    }
  };

  // Validation functions for each step
  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1: // Applicant Information
        // Validate required applicant fields
        if (!formData.applicantFirstName || !formData.applicantLastName || 
            !formData.streetAddress || !formData.city || !formData.state || 
            !formData.zipCode || !formData.primaryPhone || !formData.email || !formData.householdSize) {
          return false;
        }
        // Validate formats
        if (!isValidPhoneNumber(formData.primaryPhone) || !isValidEmail(formData.email) || !isValidZipCode(formData.zipCode)) {
          return false;
        }
        // Validate household members match household size
        const expectedSize = parseInt(formData.householdSize);
        if (formData.householdMembers.length !== expectedSize) {
          return false;
        }
        // Validate all household members have all required fields
        return formData.householdMembers.every(member => {
          const hasName = member.name && member.name.trim() !== '';
          const hasBirthDate = member.birthDate && member.birthDate.trim() !== '';
          const hasRelationship = member.relationship && member.relationship.trim() !== '';
          const hasSSN = member.last4SSN && member.last4SSN.length === 4;
          return hasName && hasBirthDate && hasRelationship && hasSSN;
        });
      case 2: // Employment
        // Get all household members who are 18 or older
        const adults = formData.householdMembers.filter(member => {
          const age = parseInt(member.age || "0");
          return age >= 18;
        });
        
        // Validate that all adults have at least current employment filled
        return adults.every(adult => {
          const employment = formData.employments[adult.id];
          if (!employment || !employment.current) return false;
          
          const current = employment.current;
          
          // If "no employment" is selected, that's valid
          if (current.noPreviousHistory === true) {
            return true;
          }
          
          // Check required fields for current employment
          if (!current.employeeName || !current.employerName || !current.position || 
              !current.employerAddress || !current.employerPhone || !current.timeEmployed || 
              !current.employmentType || !current.payRate || !current.payFrequency || !current.annualIncome) {
            return false;
          }
          
          // If time employed < 2 years, previous employment is required
          const timeEmployedNum = parseFloat(current.timeEmployed) || 0;
          const isLessThan2Years = timeEmployedNum > 0 && timeEmployedNum < 2;
          
          if (isLessThan2Years) {
            // Previous employment should be provided (either actual employment or noPreviousHistory flag)
            if (!employment.previous || employment.previous.length === 0) {
              return false;
            }
            // Check if they selected "no previous employment"
            const hasNoPreviousHistory = employment.previous.some(prev => prev.noPreviousHistory === true);
            if (hasNoPreviousHistory) {
              return true; // Valid if they certified no previous employment
            }
            // Validate previous employment fields (only for actual employment entries)
            const actualPrevious = employment.previous.filter(prev => prev.noPreviousHistory !== true);
            return actualPrevious.length > 0 && actualPrevious.every(prev => 
              prev.employeeName && prev.employerName && prev.position && 
              prev.employerAddress && prev.employerPhone && prev.timeEmployed && 
              prev.employmentType && prev.payRate && 
              prev.payFrequency && prev.annualIncome
            );
          }
          
          return true;
        });
      case 3: // Financials (Income, Assets, Liabilities)
        // Get all adults (18+) who have employment
        const adultsWithEmployment = formData.householdMembers.filter(member => {
          const ageStr = member.age || "0";
          const yearsMatch = ageStr.match(/(\d+)\s*years?/);
          const years = yearsMatch ? parseInt(yearsMatch[1]) : 0;
          if (years < 18) return false;
          
          const employment = formData.employments[member.id];
          // Check if they have current employment and it's not marked as "no employment"
          if (employment?.current && employment.current.noPreviousHistory !== true) {
            return true;
          }
          // Check if they have previous employment
          if (employment?.previous && employment.previous.length > 0) {
            const hasActualPrevious = employment.previous.some(emp => emp.noPreviousHistory !== true);
            if (hasActualPrevious) return true;
          }
          return false;
        });

        // Check if all people with employment have household income entries
        const employmentNames = adultsWithEmployment.map(m => m.name.trim().toLowerCase());
        const incomeNames = formData.householdIncome.map(entry => entry.name.trim().toLowerCase());
        const allEmploymentHasIncome = employmentNames.every(name => 
          name && incomeNames.includes(name)
        );

        // Validate that if any row has data, all fields in that row must be filled
        const hasIncomeEntries = formData.householdIncome.some(entry => 
          entry.name || entry.typeOfIncome || entry.grossAnnualAmount
        );
        const allIncomeValid = (!hasIncomeEntries || formData.householdIncome.every(entry => 
          entry.name?.trim() && entry.typeOfIncome?.trim() && entry.grossAnnualAmount?.trim()
        )) && allEmploymentHasIncome;
        
        const hasAssetEntries = formData.assets.some(asset => 
          asset.typeOfAsset || asset.assetValue || asset.bankAccountNumber || asset.annualAssetIncome
        );
        const allAssetsValid = !hasAssetEntries || formData.assets.every(asset => 
          asset.typeOfAsset?.trim() && asset.assetValue?.trim() && asset.annualAssetIncome?.trim()
        );
        
        const hasLiabilityEntries = formData.liabilities.some(liability => 
          liability.typeCreditLoan || liability.creditorsName || liability.balanceOwed || liability.monthlyPayment
        );
        const allLiabilitiesValid = !hasLiabilityEntries || formData.liabilities.every(liability => 
          liability.typeCreditLoan?.trim() && liability.creditorsName?.trim() && liability.balanceOwed?.trim() && liability.monthlyPayment?.trim()
        );
        
        return allIncomeValid && allAssetsValid && allLiabilitiesValid;
      case 4: // Property
        // Validate required property fields
        if (!formData.ownFreeClear) return false;
        if (formData.ownFreeClear === "no") {
          if (!formData.lender || !formData.monthlyPayment || !formData.loanNumber) return false;
        }
        if (!formData.hoaName || !formData.hoaMonthlyFee || !formData.hoaPhone || !formData.specialAssessmentFee) return false;
        if (!formData.hasLiens || !formData.inForeclosure || !formData.forSale || !formData.forRent) return false;
        if (!formData.hasHomeownersInsurance) return false;
        if (formData.hasHomeownersInsurance === "yes") {
          if (!formData.homeownersInsuranceCompany || !formData.homeownersInsurancePhone || !formData.homeownersInsurancePolicyNumber) return false;
        }
        if (!formData.hasFloodInsurance) return false;
        if (formData.hasFloodInsurance === "yes") {
          if (!formData.floodInsuranceCompany || !formData.floodInsurancePhone || !formData.floodInsurancePolicyNumber) return false;
        }
        return true;
      case 5: // Scope
        return !!(formData.scopeOfWork && formData.scopeOfWork.trim());
      case 6: // Signatures
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    // Validate current step before moving forward
    if (!validateStep(currentStep)) {
      // For Employment step, show inline guidance message
      if (currentStep === 2) {
        const applicantFirstName = formData.applicantFirstName || "";
        const greeting = applicantFirstName ? `Hey, ${applicantFirstName}!` : "Hey there!";
        setShowEmploymentGuidance(true);
        // Scroll to show the guidance message
        setTimeout(() => {
          const guidanceElement = document.getElementById('employment-guidance-message');
          if (guidanceElement) {
            guidanceElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 100);
      } else {
        toast({
          title: "Almost there! 🎯",
          description: "Please fill in all the required fields before we can move forward. You're doing great!",
          variant: "destructive",
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    
    // Clear employment guidance if step is valid
    if (currentStep === 2) {
      setShowEmploymentGuidance(false);
    }

    // Mark step as completed
    const newCompleted = new Set(completedSteps);
    newCompleted.add(currentStep);
    setCompletedSteps(newCompleted);
    saveCompletedSteps(newCompleted);

    // Save form data
    saveData(formData);

    // Get step name for toast message
    const stepNames: Record<number, string> = {
      1: "Your Information",
      2: "Employment Details",
      3: "Financials",
      4: "Property Information",
      5: "Scope of Work",
      6: "Review & Sign"
    };

    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
      toast({
        title: "Excellent progress! 🎉",
        description: `You've completed "${stepNames[currentStep]}"! Your progress has been saved. Let's continue to the next step.`,
      });
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      toast({
        title: "Congratulations! 🎊",
        description: "You've completed all steps! Your application is ready to submit. Amazing work!",
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    if (currentStep === 1 && familySubStep > 1) {
      // Navigate to previous family sub-step
      setFamilySubStep(familySubStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Handle family sub-step navigation
  const handleFamilySubStepNext = () => {
    // Validate current sub-step before moving forward
    if (familySubStep === 1) {
      // Validate name, contact, and demographics
      if (!formData.applicantFirstName || !formData.applicantLastName) {
        toast({
          title: "Almost there! 🎯",
          description: "Please enter your first and last name to continue.",
          variant: "destructive",
        });
        return;
      }
      if (!formData.primaryPhone || !isValidPhoneNumber(formData.primaryPhone)) {
        toast({
          title: "Almost there! 🎯",
          description: "Please enter a valid phone number.",
          variant: "destructive",
        });
        return;
      }
      if (!formData.email || !isValidEmail(formData.email)) {
        toast({
          title: "Almost there! 🎯",
          description: "Please enter a valid email address.",
          variant: "destructive",
        });
        return;
      }
      if (!formData.maritalStatus || !formData.sex || formData.ethnicity.length === 0) {
        toast({
          title: "Almost there! 🎯",
          description: "Please complete all demographic information.",
          variant: "destructive",
        });
        return;
      }
      setFamilySubStep(2);
    } else if (familySubStep === 2) {
      // Validate address
      if (!formData.streetAddress || !formData.city || !formData.state || !formData.zipCode) {
        toast({
          title: "Almost there! 🎯",
          description: "Please complete your address information to continue.",
          variant: "destructive",
        });
        return;
      }
      setFamilySubStep(3);
    } else if (familySubStep === 3) {
      // Employment sub-step for applicant - check if employment is selected and if yes, validate required fields
      const applicantId = formData.householdMembers[0]?.id;
      if (applicantId) {
        const applicantEmployment = formData.employments[applicantId];
        if (applicantEmployment?.current && applicantEmployment.current.noPreviousHistory !== true) {
          // Employment is filled, validate required fields
          const current = applicantEmployment.current;
          if (!current.employeeName || !current.employerName || !current.position || 
              !current.employerAddress || !current.employerPhone || !current.timeEmployed || 
              !current.employmentType || !current.payRate || !current.payFrequency || !current.annualIncome) {
            toast({
              title: "Almost there! 🎯",
              description: "Please complete all employment information.",
              variant: "destructive",
            });
            return;
          }
        }
      }
      setFamilySubStep(4);
    } else if (familySubStep === 4) {
      // Validate household size
      if (!formData.householdSize || parseInt(formData.householdSize) < 1) {
        toast({
          title: "Almost there! 🎯",
          description: "Please tell us how many people are in your household.",
          variant: "destructive",
        });
        return;
      }
      // Initialize household members if needed
      const size = parseInt(formData.householdSize);
      if (formData.householdMembers.length !== size) {
        const members: HouseholdMember[] = [];
        const applicantName = `${formData.applicantFirstName} ${formData.applicantMiddleName} ${formData.applicantLastName}`.trim().replace(/\s+/g, ' ');
        for (let i = 0; i < size; i++) {
          members.push({
            id: `member-${Date.now()}-${i}`,
            name: i === 0 && applicantName ? applicantName : "",
            birthDate: "",
            age: "",
            relationship: i === 0 ? "Self" : "",
            last4SSN: "",
          });
        }
        setFormData(prev => ({ ...prev, householdMembers: members }));
      }
      setFamilySubStep(5);
      setCurrentHouseholdMemberIndex(0);
    } else if (familySubStep === 5) {
      // Household roster - check if we've completed all members
      const currentMember = formData.householdMembers[currentHouseholdMemberIndex];
      if (!currentMember.name || !currentMember.birthDate || !currentMember.relationship || !currentMember.last4SSN || currentMember.last4SSN.length !== 4) {
        toast({
          title: "Almost there! 🎯",
          description: `Please complete all information for ${currentMember.name || "this household member"}.`,
          variant: "destructive",
        });
        return;
      }
      // Move to next member or to employment sub-step
      if (currentHouseholdMemberIndex < formData.householdMembers.length - 1) {
        setCurrentHouseholdMemberIndex(currentHouseholdMemberIndex + 1);
      } else {
        // All members completed, move to employment sub-step
        setFamilySubStep(6);
        setCurrentHouseholdMemberIndex(0);
      }
    } else if (familySubStep === 6) {
      // Household employment - check if we've completed all adults
      const adults = formData.householdMembers.filter(member => {
        const ageStr = member.age || "0";
        const yearsMatch = ageStr.match(/(\d+)\s*years?/);
        const years = yearsMatch ? parseInt(yearsMatch[1]) : 0;
        return years >= 18;
      });
      
      // Validate current adult's employment if employment is selected
      if (adults.length > 0 && currentHouseholdMemberIndex < adults.length) {
        const currentAdult = adults[currentHouseholdMemberIndex];
        const employment = formData.employments[currentAdult.id];
        if (employment?.current && employment.current.noPreviousHistory !== true) {
          // Employment is filled, validate required fields
          const current = employment.current;
          if (!current.employeeName || !current.employerName || !current.position || 
              !current.employerAddress || !current.employerPhone || !current.timeEmployed || 
              !current.employmentType || !current.payRate || !current.payFrequency || !current.annualIncome) {
            toast({
              title: "Almost there! 🎯",
              description: `Please complete all employment information for ${currentAdult.name || "this household member"}.`,
              variant: "destructive",
            });
            return;
          }
        }
      }
      
      if (currentHouseholdMemberIndex < adults.length - 1) {
        setCurrentHouseholdMemberIndex(currentHouseholdMemberIndex + 1);
      } else {
        // All sub-steps completed, move to Step 2
        setCurrentStep(2);
        setFamilySubStep(1); // Reset for next time
        setCurrentHouseholdMemberIndex(0);
        toast({
          title: "Excellent progress! 🎉",
          description: "You've completed the Family section! Let's continue to Employment Details.",
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStepClick = (step: number) => {
    // Allow going back to any previous step
    if (step < currentStep || completedSteps.has(step - 1) || step === 1) {
      setCurrentStep(step);
    } else {
      toast({
        title: "Let's take it step by step",
        description: "Please complete the previous steps first. We'll get there together!",
        variant: "destructive",
      });
    }
  };

  const handleSaveDraft = () => {
    saveData(formData);
    toast({
      title: "Draft saved",
      description: "Your application has been saved. You can resume anytime.",
    });
  };

  const progress = (currentStep / STEPS.length) * 100;

  return (
    <Layout showSidebar={false}>
      <Breadcrumb
        items={[
          { label: "Housing and Community Development", href: "/" },
          { label: "Condo Special Assessment Program", href: "/condo-program" },
          { label: t("app.welcome") },
        ]}
      />

      <section className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 py-6 border-b">
        <div className="gov-container">
          <div className="mb-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              Condo Special Assessment Loan Application
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              We're here to help you through this process. Your information is automatically saved as you go.
            </p>
          </div>
          
          {/* Progress Steps - More Engaging */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1 flex items-center gap-1">
              {STEPS.map((step, index) => {
                const stepNumber = index + 1;
                const isActive = currentStep === stepNumber;
                const isCompleted = completedSteps.has(stepNumber);
                const isAccessible = stepNumber <= currentStep || isCompleted;
                
                return (
                  <div key={step} className="flex items-center flex-1">
                    <div className="flex flex-col items-center flex-1">
                      <button
                        onClick={() => isAccessible && handleStepClick(stepNumber)}
                        disabled={!isAccessible}
                        className={`
                          relative flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all
                          ${isActive 
                            ? 'bg-blue-600 border-blue-600 text-white shadow-lg scale-110' 
                            : isCompleted
                            ? 'bg-green-500 border-green-500 text-white'
                            : isAccessible
                            ? 'bg-white border-gray-300 text-gray-600 hover:border-blue-400 hover:bg-blue-50'
                            : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                          }
                        `}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <span className="text-sm font-semibold">{stepNumber}</span>
                        )}
                        {isActive && (
                          <span className="absolute -bottom-1 -right-1 h-3 w-3 bg-blue-600 rounded-full border-2 border-white animate-pulse"></span>
                        )}
                      </button>
                      <span className={`
                        text-xs mt-1 text-center max-w-[60px] leading-tight
                        ${isActive ? 'font-semibold text-blue-600' : 'text-gray-500'}
                      `}>
                        {stepNumber === 1 ? 'Your Info' :
                         stepNumber === 2 ? 'Employment' :
                         stepNumber === 3 ? 'Financials' :
                         stepNumber === 4 ? 'Property' :
                         stepNumber === 5 ? 'Scope' :
                         'Sign'}
                      </span>
                    </div>
                    {stepNumber < STEPS.length && (
                      <div className={`
                        flex-1 h-0.5 mx-1
                        ${stepNumber < currentStep || completedSteps.has(stepNumber) 
                          ? 'bg-green-500' 
                          : 'bg-gray-200'
                        }
                      `} />
                    )}
                  </div>
                );
              })}
            </div>
            <div className="ml-4">
              <LanguageSelector />
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-2">
            <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
              <span>Your progress</span>
              <span className="font-semibold">{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      </section>

      <section className="py-6">
        <div className="gov-container">


          {/* Action Buttons at Top */}
          <div className="mb-6 flex items-center justify-between gap-4 transition-all duration-200">
            <Button 
              variant="outline" 
              onClick={onBack}
              className="transition-all duration-200 hover:scale-105"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Program Info
            </Button>
            <div className="flex gap-3">
              {currentStep === 1 && (
                <Button 
                  variant="outline" 
                  onClick={() => handlePrintStep(1)}
                  className="transition-all duration-200 hover:scale-105"
                >
                  <Printer className="mr-2 h-4 w-4" />
                  Print Step 1 PDF
                </Button>
              )}
              <Button 
                variant="ghost" 
                onClick={handleSaveDraft}
                className="transition-all duration-200 hover:scale-105"
              >
                <Save className="mr-2 h-4 w-4" />
                Save Draft
              </Button>
              {currentStep > 1 && (
                <Button 
                  variant="outline" 
                  onClick={handlePrev}
                  className="transition-all duration-200 hover:scale-105"
                >
                  {t("app.previous")}
                </Button>
              )}
              {currentStep < STEPS.length ? (
                <Button 
                  onClick={(e) => {
                    if (!validateStep(currentStep)) {
                      // For Employment step, show inline guidance
                      if (currentStep === 2) {
                        setShowEmploymentGuidance(true);
                        setTimeout(() => {
                          const guidanceElement = document.getElementById('employment-guidance-message');
                          if (guidanceElement) {
                            guidanceElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }
                        }, 100);
                      }
                      e.preventDefault();
                      return;
                    }
                    handleNext();
                  }}
                  disabled={!validateStep(currentStep)}
                  className="transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  Continue
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button 
                  onClick={handlePrintComplete}
                  className="transition-all duration-200 hover:scale-105"
                >
                  <Printer className="mr-2 h-4 w-4" />
                  Print Complete Application
                </Button>
              )}
            </div>
          </div>

          {/* Step Content */}
          <Card className="mb-6 transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-lg">
                {currentStep === 1 && "Family"}
                {currentStep === 2 && "Employment Details"}
                {currentStep === 3 && "Financials"}
                {currentStep === 4 && "Property Information"}
                {currentStep === 5 && "Scope of Work"}
                {currentStep === 6 && "Review & Sign"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Step 1: Applicant Information */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <p className="text-xs text-muted-foreground">
                      <span className="font-semibold">Note:</span> The homeowner is considered the applicant
                    </p>

                  {/* Applicant Information */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="relative">
                        <Label htmlFor="applicantFirstName">First Name *</Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="w-full">
                                <Input 
                                  id="applicantFirstName"
                                  name="applicantFirstName"
                                  autoComplete="given-name"
                                  value={formData.applicantFirstName}
                                  onChange={(e) => setFormData(prev => ({ ...prev, applicantFirstName: e.target.value }))}
                                  placeholder="Enter your first name"
                                  className={cn(
                                    "w-full transition-all duration-200",
                                    missingFields.includes('applicantFirstName') && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                    !missingFields.includes('applicantFirstName') && isFieldValid('applicantFirstName') && "border-green-500 focus:border-green-500"
                                  )}
                                />
                              </div>
                            </TooltipTrigger>
                            {missingFields.includes('applicantFirstName') && (
                              <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                <div className="flex items-center gap-2">
                                  <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                  <span className="text-sm text-orange-900 dark:text-orange-100">We need your first name to get started</span>
                                </div>
                              </TooltipContent>
                            )}
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <div>
                        <Label htmlFor="applicantMiddleName">Middle Name</Label>
                        <Input 
                          id="applicantMiddleName"
                          name="applicantMiddleName"
                          autoComplete="additional-name"
                          value={formData.applicantMiddleName}
                          onChange={(e) => setFormData(prev => ({ ...prev, applicantMiddleName: e.target.value }))}
                          placeholder="Enter your middle name"
                        />
                      </div>
                      <div className="relative">
                        <Label htmlFor="applicantLastName">Last Name *</Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="w-full">
                                <Input 
                                  id="applicantLastName"
                                  name="applicantLastName"
                                  autoComplete="family-name"
                                  value={formData.applicantLastName}
                                  onChange={(e) => setFormData(prev => ({ ...prev, applicantLastName: e.target.value }))}
                                  placeholder="Enter your last name"
                                  className={cn(
                                    "w-full transition-all duration-200",
                                    missingFields.includes('applicantLastName') && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                    !missingFields.includes('applicantLastName') && isFieldValid('applicantLastName') && "border-green-500 focus:border-green-500"
                                  )}
                                />
                              </div>
                            </TooltipTrigger>
                            {missingFields.includes('applicantLastName') && (
                              <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                <div className="flex items-center gap-2">
                                  <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                  <span className="text-sm text-orange-900 dark:text-orange-100">Please provide your last name</span>
                                </div>
                              </TooltipContent>
                            )}
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </div>

                    {/* Co-Applicant Information */}
                    <div className="pt-4 border-t">
                      <Label className="text-sm font-medium mb-3 block">Co-Applicant (if applicable)</Label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="coApplicantFirstName">First Name</Label>
                          <Input 
                            id="coApplicantFirstName" 
                            value={formData.coApplicantFirstName}
                            onChange={(e) => setFormData(prev => ({ ...prev, coApplicantFirstName: e.target.value }))}
                            placeholder="Enter co-applicant's first name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="coApplicantMiddleName">Middle Name</Label>
                          <Input 
                            id="coApplicantMiddleName" 
                            value={formData.coApplicantMiddleName}
                            onChange={(e) => setFormData(prev => ({ ...prev, coApplicantMiddleName: e.target.value }))}
                            placeholder="Enter co-applicant's middle name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="coApplicantLastName">Last Name</Label>
                          <Input 
                            id="coApplicantLastName" 
                            value={formData.coApplicantLastName}
                            onChange={(e) => setFormData(prev => ({ ...prev, coApplicantLastName: e.target.value }))}
                            placeholder="Enter co-applicant's last name"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="pt-4 border-t">
                      <Label className="text-sm font-medium mb-3 block">Contact Information</Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="relative">
                          <Label htmlFor="primaryPhone">Primary Contact Number *</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="w-full">
                                  <Input 
                                    id="primaryPhone"
                                    name="primaryPhone"
                                    type="tel"
                                    autoComplete="tel"
                                    value={formData.primaryPhone}
                                    onChange={(e) => {
                                      const formatted = formatPhoneNumber(e.target.value);
                                      setFormData(prev => ({ ...prev, primaryPhone: formatted }));
                                      // Validate phone number
                                      if (formatted && !isValidPhoneNumber(formatted)) {
                                        setValidationErrors(prev => ({ ...prev, phone: "Please enter a valid 10-digit phone number" }));
                                      } else {
                                        setValidationErrors(prev => {
                                          const newErrors = { ...prev };
                                          delete newErrors.phone;
                                          return newErrors;
                                        });
                                      }
                                    }}
                                    placeholder="(XXX) XXX-XXXX"
                                    maxLength={14}
                                    className={cn(
                                      "w-full placeholder:text-muted-foreground/50 transition-all duration-200",
                                      (missingFields.includes('primaryPhone') || validationErrors.phone) && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                      !missingFields.includes('primaryPhone') && !validationErrors.phone && isFieldValid('primaryPhone') && "border-green-500 focus:border-green-500"
                                    )}
                                  />
                                </div>
                              </TooltipTrigger>
                              {(missingFields.includes('primaryPhone') || validationErrors.phone) && (
                                <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                  <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                    <span className="text-sm text-orange-900 dark:text-orange-100">
                                      {validationErrors.phone || "How can we reach you?"}
                                    </span>
                                  </div>
                                </TooltipContent>
                              )}
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <div>
                          <Label htmlFor="secondaryContact">Secondary Contact (optional)</Label>
                          <Input 
                            id="secondaryContact" 
                            type="tel" 
                            value={formData.secondaryContact}
                            onChange={(e) => setFormData(prev => ({ ...prev, secondaryContact: e.target.value }))}
                            placeholder="Enter another contact method"
                            className="placeholder:text-muted-foreground/50"
                          />
                        </div>
                        <div className="md:col-span-2 relative">
                          <Label htmlFor="email">Email Address *</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="w-full">
                                  <Input 
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    value={formData.email}
                                    onChange={(e) => {
                                      const emailValue = e.target.value;
                                      setFormData(prev => ({ ...prev, email: emailValue }));
                                      // Validate email format
                                      if (emailValue && !isValidEmail(emailValue)) {
                                        setValidationErrors(prev => ({ ...prev, email: "Please enter a valid email address" }));
                                      } else {
                                        setValidationErrors(prev => {
                                          const newErrors = { ...prev };
                                          delete newErrors.email;
                                          return newErrors;
                                        });
                                      }
                                    }}
                                    placeholder="Enter your email address"
                                    className={cn(
                                      "w-full placeholder:text-muted-foreground/50 transition-all duration-200",
                                      (missingFields.includes('email') || validationErrors.email) && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                      !missingFields.includes('email') && !validationErrors.email && isFieldValid('email') && "border-green-500 focus:border-green-500"
                                    )}
                                  />
                                </div>
                              </TooltipTrigger>
                              {(missingFields.includes('email') || validationErrors.email) && (
                                <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                  <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                    <span className="text-sm text-orange-900 dark:text-orange-100">
                                      {validationErrors.email || "Please enter your email address"}
                                    </span>
                                  </div>
                                </TooltipContent>
                              )}
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Address Information */}
                  <div className="pt-4 border-t">
                      <Label className="text-sm font-medium mb-3 block">Address</Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2 relative">
                          <Label htmlFor="streetAddress">Street Address *</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="w-full">
                                  <Input 
                                    id="streetAddress"
                                    name="streetAddress"
                                    autoComplete="street-address"
                                    value={formData.streetAddress}
                                    onChange={(e) => setFormData(prev => ({ ...prev, streetAddress: e.target.value }))}
                                    placeholder="Enter your street address"
                                    className={cn(
                                      "w-full transition-all duration-200",
                                      missingFields.includes('streetAddress') && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                      !missingFields.includes('streetAddress') && isFieldValid('streetAddress') && "border-green-500 focus:border-green-500"
                                    )}
                                  />
                                </div>
                              </TooltipTrigger>
                              {missingFields.includes('streetAddress') && (
                                <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                  <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                    <span className="text-sm text-orange-900 dark:text-orange-100">Your address helps us verify your property</span>
                                  </div>
                                </TooltipContent>
                              )}
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <div className="md:col-span-2">
                          <Label htmlFor="addressLine2">Apartment, Suite, or Unit (optional)</Label>
                          <Input 
                            id="addressLine2"
                            name="addressLine2"
                            autoComplete="address-line2"
                            value={formData.addressLine2}
                            onChange={(e) => setFormData(prev => ({ ...prev, addressLine2: e.target.value }))}
                            placeholder="Enter apartment, suite, or unit number"
                          />
                        </div>
                        <div className="relative">
                          <Label htmlFor="city">City *</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="w-full">
                                  <Input 
                                    id="city"
                                    name="city"
                                    autoComplete="address-level2"
                                    value={formData.city}
                                    onChange={(e) => {
                                      const cityValue = e.target.value;
                                      setFormData(prev => ({ ...prev, city: cityValue }));
                                      // Validate city against state when state is selected
                                      if (formData.state && cityValue) {
                                        const validation = validateCityState(cityValue, formData.state);
                                        if (!validation.isValid) {
                                          setValidationErrors(prev => ({ ...prev, city: validation.message }));
                                        } else {
                                          setValidationErrors(prev => {
                                            const newErrors = { ...prev };
                                            delete newErrors.city;
                                            return newErrors;
                                          });
                                        }
                                      }
                                    }}
                                    onBlur={async () => {
                                      // Validate address when user leaves the field
                                      if (formData.streetAddress && formData.city && formData.state && formData.zipCode) {
                                        const result = await validateAddress(
                                          formData.streetAddress,
                                          formData.addressLine2,
                                          formData.city,
                                          formData.state,
                                          formData.zipCode
                                        );
                                        if (result.suggestedAddress && !result.isValid) {
                                          setSuggestedAddress(result.suggestedAddress);
                                          setShowAddressSuggestion(true);
                                        }
                                      }
                                    }}
                                    placeholder="Enter your city"
                                    className={cn(
                                      "w-full transition-all duration-200",
                                      (missingFields.includes('city') || validationErrors.city) && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                      !missingFields.includes('city') && !validationErrors.city && isFieldValid('city') && "border-green-500 focus:border-green-500"
                                    )}
                                  />
                                </div>
                              </TooltipTrigger>
                              {(missingFields.includes('city') || validationErrors.city) && (
                                <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                  <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                    <span className="text-sm text-orange-900 dark:text-orange-100">
                                      {validationErrors.city || "Which city do you live in?"}
                                    </span>
                                  </div>
                                </TooltipContent>
                              )}
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <div className="relative">
                          <Label htmlFor="state">State *</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="w-full">
                                  <Select
                                    value={formData.state}
                                    onValueChange={(value) => {
                                      setFormData(prev => ({ ...prev, state: value }));
                                      // Re-validate city when state changes
                                      if (formData.city) {
                                        const validation = validateCityState(formData.city, value);
                                        if (!validation.isValid) {
                                          setValidationErrors(prev => ({ ...prev, city: validation.message }));
                                        } else {
                                          setValidationErrors(prev => {
                                            const newErrors = { ...prev };
                                            delete newErrors.city;
                                            return newErrors;
                                          });
                                        }
                                      }
                                    }}
                                  >
                                    <SelectTrigger className={cn(
                                      "w-full transition-all duration-200",
                                      missingFields.includes('state') && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                      !missingFields.includes('state') && isFieldValid('state') && "border-green-500 focus:border-green-500"
                                    )}>
                                      <SelectValue placeholder="Select state" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="FL">Florida (FL)</SelectItem>
                                      <SelectItem value="AL">Alabama (AL)</SelectItem>
                                      <SelectItem value="AK">Alaska (AK)</SelectItem>
                                      <SelectItem value="AZ">Arizona (AZ)</SelectItem>
                                      <SelectItem value="AR">Arkansas (AR)</SelectItem>
                                      <SelectItem value="CA">California (CA)</SelectItem>
                                      <SelectItem value="CO">Colorado (CO)</SelectItem>
                                      <SelectItem value="CT">Connecticut (CT)</SelectItem>
                                      <SelectItem value="DE">Delaware (DE)</SelectItem>
                                      <SelectItem value="GA">Georgia (GA)</SelectItem>
                                      <SelectItem value="HI">Hawaii (HI)</SelectItem>
                                      <SelectItem value="ID">Idaho (ID)</SelectItem>
                                      <SelectItem value="IL">Illinois (IL)</SelectItem>
                                      <SelectItem value="IN">Indiana (IN)</SelectItem>
                                      <SelectItem value="IA">Iowa (IA)</SelectItem>
                                      <SelectItem value="KS">Kansas (KS)</SelectItem>
                                      <SelectItem value="KY">Kentucky (KY)</SelectItem>
                                      <SelectItem value="LA">Louisiana (LA)</SelectItem>
                                      <SelectItem value="ME">Maine (ME)</SelectItem>
                                      <SelectItem value="MD">Maryland (MD)</SelectItem>
                                      <SelectItem value="MA">Massachusetts (MA)</SelectItem>
                                      <SelectItem value="MI">Michigan (MI)</SelectItem>
                                      <SelectItem value="MN">Minnesota (MN)</SelectItem>
                                      <SelectItem value="MS">Mississippi (MS)</SelectItem>
                                      <SelectItem value="MO">Missouri (MO)</SelectItem>
                                      <SelectItem value="MT">Montana (MT)</SelectItem>
                                      <SelectItem value="NE">Nebraska (NE)</SelectItem>
                                      <SelectItem value="NV">Nevada (NV)</SelectItem>
                                      <SelectItem value="NH">New Hampshire (NH)</SelectItem>
                                      <SelectItem value="NJ">New Jersey (NJ)</SelectItem>
                                      <SelectItem value="NM">New Mexico (NM)</SelectItem>
                                      <SelectItem value="NY">New York (NY)</SelectItem>
                                      <SelectItem value="NC">North Carolina (NC)</SelectItem>
                                      <SelectItem value="ND">North Dakota (ND)</SelectItem>
                                      <SelectItem value="OH">Ohio (OH)</SelectItem>
                                      <SelectItem value="OK">Oklahoma (OK)</SelectItem>
                                      <SelectItem value="OR">Oregon (OR)</SelectItem>
                                      <SelectItem value="PA">Pennsylvania (PA)</SelectItem>
                                      <SelectItem value="RI">Rhode Island (RI)</SelectItem>
                                      <SelectItem value="SC">South Carolina (SC)</SelectItem>
                                      <SelectItem value="SD">South Dakota (SD)</SelectItem>
                                      <SelectItem value="TN">Tennessee (TN)</SelectItem>
                                      <SelectItem value="TX">Texas (TX)</SelectItem>
                                      <SelectItem value="UT">Utah (UT)</SelectItem>
                                      <SelectItem value="VT">Vermont (VT)</SelectItem>
                                      <SelectItem value="VA">Virginia (VA)</SelectItem>
                                      <SelectItem value="WA">Washington (WA)</SelectItem>
                                      <SelectItem value="WV">West Virginia (WV)</SelectItem>
                                      <SelectItem value="WI">Wisconsin (WI)</SelectItem>
                                      <SelectItem value="WY">Wyoming (WY)</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </TooltipTrigger>
                              {missingFields.includes('state') && (
                                <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                  <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                    <span className="text-sm text-orange-900 dark:text-orange-100">Please select your state</span>
                                  </div>
                                </TooltipContent>
                              )}
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <div className="relative">
                          <Label htmlFor="zipCode">Zip Code *</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="w-full">
                                  <Input 
                                    id="zipCode"
                                    name="zipCode"
                                    autoComplete="postal-code"
                                    value={formData.zipCode}
                                    onChange={(e) => {
                                      const zipValue = e.target.value.replace(/\D/g, "").slice(0, 5);
                                      setFormData(prev => ({ ...prev, zipCode: zipValue }));
                                      // Validate zip code format
                                      if (zipValue.length === 5 && !isValidZipCode(zipValue)) {
                                        setValidationErrors(prev => ({ ...prev, zipCode: "Invalid zip code format" }));
                                      } else {
                                        setValidationErrors(prev => {
                                          const newErrors = { ...prev };
                                          delete newErrors.zipCode;
                                          return newErrors;
                                        });
                                      }
                                    }}
                                    placeholder="Enter your zip code"
                                    maxLength={5}
                                    className={cn(
                                      "w-full transition-all duration-200",
                                      (missingFields.includes('zipCode') || validationErrors.zipCode) && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                      !missingFields.includes('zipCode') && !validationErrors.zipCode && isFieldValid('zipCode') && isValidZipCode(formData.zipCode) && "border-green-500 focus:border-green-500"
                                    )}
                                  />
                                </div>
                              </TooltipTrigger>
                              {(missingFields.includes('zipCode') || validationErrors.zipCode) && (
                                <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                  <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                    <span className="text-sm text-orange-900 dark:text-orange-100">
                                      {validationErrors.zipCode || "We need your zip code"}
                                    </span>
                                  </div>
                                </TooltipContent>
                              )}
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="pt-4 border-t">
                      <Label className="text-sm font-medium mb-3 block">Contact Information</Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="relative">
                          <Label htmlFor="primaryPhone">Primary Contact Number *</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="w-full">
                                  <Input 
                                    id="primaryPhone"
                                    name="primaryPhone"
                                    type="tel"
                                    autoComplete="tel"
                                    value={formData.primaryPhone}
                                    onChange={(e) => {
                                      const formatted = formatPhoneNumber(e.target.value);
                                      setFormData(prev => ({ ...prev, primaryPhone: formatted }));
                                      // Validate phone number
                                      if (formatted && !isValidPhoneNumber(formatted)) {
                                        setValidationErrors(prev => ({ ...prev, phone: "Please enter a valid 10-digit phone number" }));
                                      } else {
                                        setValidationErrors(prev => {
                                          const newErrors = { ...prev };
                                          delete newErrors.phone;
                                          return newErrors;
                                        });
                                      }
                                    }}
                                    placeholder="(XXX) XXX-XXXX"
                                    maxLength={14}
                                    className={cn(
                                      "w-full placeholder:text-muted-foreground/50 transition-all duration-200",
                                      (missingFields.includes('primaryPhone') || validationErrors.phone) && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                      !missingFields.includes('primaryPhone') && !validationErrors.phone && isFieldValid('primaryPhone') && "border-green-500 focus:border-green-500"
                                    )}
                                  />
                                </div>
                              </TooltipTrigger>
                              {(missingFields.includes('primaryPhone') || validationErrors.phone) && (
                                <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                  <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                    <span className="text-sm text-orange-900 dark:text-orange-100">
                                      {validationErrors.phone || "How can we reach you?"}
                                    </span>
                                  </div>
                                </TooltipContent>
                              )}
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <div>
                          <Label htmlFor="secondaryContact">Secondary Contact (optional)</Label>
                          <Input 
                            id="secondaryContact" 
                            type="tel" 
                            value={formData.secondaryContact}
                            onChange={(e) => setFormData(prev => ({ ...prev, secondaryContact: e.target.value }))}
                            placeholder="Enter another contact method"
                            className="placeholder:text-muted-foreground/50"
                          />
                        </div>
                        <div className="md:col-span-2 relative">
                          <Label htmlFor="email">Email Address *</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="w-full">
                                  <Input 
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    value={formData.email}
                                    onChange={(e) => {
                                      const emailValue = e.target.value;
                                      setFormData(prev => ({ ...prev, email: emailValue }));
                                      // Validate email format
                                      if (emailValue && !isValidEmail(emailValue)) {
                                        setValidationErrors(prev => ({ ...prev, email: "Please enter a valid email address" }));
                                      } else {
                                        setValidationErrors(prev => {
                                          const newErrors = { ...prev };
                                          delete newErrors.email;
                                          return newErrors;
                                        });
                                      }
                                    }}
                                    placeholder="Enter your email address"
                                    className={cn(
                                      "w-full placeholder:text-muted-foreground/50 transition-all duration-200",
                                      (missingFields.includes('email') || validationErrors.email) && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                      !missingFields.includes('email') && !validationErrors.email && isFieldValid('email') && "border-green-500 focus:border-green-500"
                                    )}
                                  />
                                </div>
                              </TooltipTrigger>
                              {(missingFields.includes('email') || validationErrors.email) && (
                                <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                  <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                    <span className="text-sm text-orange-900 dark:text-orange-100">
                                      {validationErrors.email || "Please enter your email address"}
                                    </span>
                                  </div>
                                </TooltipContent>
                              )}
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </div>
                    </div>

                  {/* Household Size and Roster */}
                  <div className="pt-6 border-t space-y-4">
                    <div className="relative">
                      <Label htmlFor="householdSize" className="text-base font-semibold">Household Size *</Label>
                      {formData.householdSize && parseInt(formData.householdSize) > 0 && (
                        <p className="text-xs text-green-600 dark:text-green-400 mb-1">
                          {eligibilityData && parseInt(formData.householdSize) === eligibilityData.householdSize ? (
                            <>✓ We know you have {parseInt(formData.householdSize)} {parseInt(formData.householdSize) === 1 ? 'person' : 'people'} in your household</>
                          ) : (
                            <>✓ You've indicated your household has {parseInt(formData.householdSize)} {parseInt(formData.householdSize) === 1 ? 'person' : 'people'}</>
                          )}
                        </p>
                      )}
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="w-full">
                              <Select
                                value={formData.householdSize}
                                onValueChange={(value) => {
                                  const size = parseInt(value);
                                  setFormData(prev => {
                                    // Always update household members when size changes
                                    const currentSize = prev.householdMembers.length;
                                    let members: HouseholdMember[] = [];
                                    
                                    if (size > 0) {
                                      // If increasing size, add new empty members
                                      if (size > currentSize) {
                                        // Keep existing members and add new ones
                                        members = [...prev.householdMembers];
                                        for (let i = currentSize; i < size; i++) {
                                          members.push({
                                            id: `member-${Date.now()}-${i}`,
                                            name: i === 0 && !prev.householdMembers[0]?.name ? `${prev.applicantFirstName} ${prev.applicantMiddleName} ${prev.applicantLastName}`.trim().replace(/\s+/g, ' ') : "",
                                            birthDate: "",
                                            age: "",
                                            relationship: i === 0 && !prev.householdMembers[0]?.relationship ? "Self" : "",
                                            last4SSN: "",
                                          });
                                        }
                                      } 
                                      // If decreasing size, remove excess members
                                      else if (size < currentSize) {
                                        members = prev.householdMembers.slice(0, size);
                                      }
                                      // If same size but empty, initialize
                                      else if (currentSize === 0) {
                                        for (let i = 0; i < size; i++) {
                                          members.push({
                                            id: `member-${Date.now()}-${i}`,
                                            name: i === 0 ? `${prev.applicantFirstName} ${prev.applicantMiddleName} ${prev.applicantLastName}`.trim().replace(/\s+/g, ' ') : "",
                                            birthDate: "",
                                            age: "",
                                            relationship: i === 0 ? "Self" : "",
                                            last4SSN: "",
                                          });
                                        }
                                      }
                                      // Same size, keep existing
                                      else {
                                        members = prev.householdMembers;
                                      }
                                    }
                                    
                                    return {
                                      ...prev,
                                      householdSize: value,
                                      householdMembers: members,
                                    };
                                  });
                                }}
                              >
                                <SelectTrigger 
                                  id="householdSize" 
                                  className={cn(
                                    "w-full md:w-64 transition-all duration-200",
                                    missingFields.includes('householdSize') && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500"
                                  )}
                                >
                                  <SelectValue placeholder="Select household size" />
                                </SelectTrigger>
                                <SelectContent>
                                  {[1, 2, 3, 4, 5, 6, 7, 8].map((size) => (
                                    <SelectItem key={size} value={size.toString()}>
                                      {size} {size === 1 ? "Person" : "Persons"}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </TooltipTrigger>
                          {missingFields.includes('householdSize') && !eligibilityData && (
                            <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                              <div className="flex items-center gap-2">
                                <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                <span className="text-sm text-orange-900 dark:text-orange-100">How many people live in your household?</span>
                              </div>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
                    </div>

                    {/* Household Roster Table */}
                    <div className="space-y-3">
                      <Label className="text-base font-semibold">Household Roster</Label>
                      <div className="border rounded-lg">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Name</TableHead>
                              <TableHead>Birth Date</TableHead>
                              <TableHead>Age</TableHead>
                              <TableHead>Relationship</TableHead>
                              <TableHead>Last 4 Digit of SS#</TableHead>
                              <TableHead className="w-12"></TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {formData.householdMembers.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                                  Select household size above to add members
                                </TableCell>
                              </TableRow>
                            ) : (
                              formData.householdMembers.map((member) => (
                                <TableRow key={member.id}>
                                  <TableCell>
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <div className="w-full">
                                            <Input
                                              value={member.name}
                                              onChange={(e) => updateHouseholdMember(member.id, "name", e.target.value)}
                                              placeholder="Full name"
                                              required
                                              className={cn(
                                                "min-w-32 transition-all duration-200 w-full",
                                                missingFields.includes(`member-${member.id}-name`) && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                                !missingFields.includes(`member-${member.id}-name`) && member.name?.trim() && "border-green-500 focus:border-green-500"
                                              )}
                                            />
                                          </div>
                                        </TooltipTrigger>
                                        {missingFields.includes(`member-${member.id}-name`) && (
                                          <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                            <div className="flex items-center gap-2">
                                              <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                              <span className="text-sm text-orange-900 dark:text-orange-100">Please provide the name for this household member</span>
                                            </div>
                                          </TooltipContent>
                                        )}
                                      </Tooltip>
                                    </TooltipProvider>
                                  </TableCell>
                                  <TableCell>
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <div className="w-full">
                                            <div className="relative">
                                              <Input
                                                type="text"
                                                value={birthDateInputs[member.id] !== undefined 
                                                  ? birthDateInputs[member.id] 
                                                  : (member.birthDate ? format(new Date(member.birthDate), "MM/dd/yyyy") : "")}
                                                onChange={(e) => {
                                                  const value = e.target.value;
                                                  // Allow MM/DD/YYYY format
                                                  const cleaned = value.replace(/[^\d\/]/g, '');
                                                  const parts = cleaned.split('/');
                                                  
                                                  // Format as user types
                                                  let formatted = cleaned;
                                                  if (parts.length > 1 && parts[0].length === 2 && !cleaned.includes('/', 2)) {
                                                    formatted = parts[0] + '/' + parts.slice(1).join('');
                                                  }
                                                  if (parts.length > 2 && parts[1].length === 2 && parts[2].length <= 4) {
                                                    formatted = parts[0] + '/' + parts[1] + '/' + parts[2];
                                                  }
                                                  
                                                  // Update the input display value
                                                  setBirthDateInputs(prev => ({ ...prev, [member.id]: formatted }));
                                                  
                                                  // Try to parse the date if complete
                                                  if (formatted.length === 10 && formatted.split('/').length === 3) {
                                                    const [month, day, year] = formatted.split('/').map(Number);
                                                    if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year >= 1900 && year <= new Date().getFullYear()) {
                                                      const date = new Date(year, month - 1, day);
                                                      if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day && date <= new Date()) {
                                                        const dateStr = date.toISOString().split('T')[0];
                                                        const age = calculateAge(dateStr);
                                                        const ageInYears = calculateAgeInYears(dateStr);
                                                        
                                                        // Check if this is the main applicant (first member) and they're under 18
                                                        const isMainApplicant = formData.householdMembers.findIndex(m => m.id === member.id) === 0;
                                                        if (isMainApplicant && ageInYears < 18) {
                                                          // Main applicant must be at least 18 years old - set error
                                                          setBirthDateErrors(prev => ({
                                                            ...prev,
                                                            [member.id]: "The main applicant must be at least 18 years old"
                                                          }));
                                                          return;
                                                        }
                                                        
                                                        updateHouseholdMemberFields(member.id, {
                                                          birthDate: dateStr,
                                                          age: age
                                                        });
                                                        // Clear any validation error
                                                        setBirthDateErrors(prev => {
                                                          const newState = { ...prev };
                                                          delete newState[member.id];
                                                          return newState;
                                                        });
                                                      }
                                                    }
                                                  }
                                                }}
                                                onBlur={(e) => {
                                                  const value = e.target.value;
                                                  // Clear any previous error
                                                  setBirthDateErrors(prev => {
                                                    const newState = { ...prev };
                                                    delete newState[member.id];
                                                    return newState;
                                                  });
                                                  
                                                  if (value && value.length === 10) {
                                                    const [month, day, year] = value.split('/').map(Number);
                                                    if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year >= 1900 && year <= new Date().getFullYear()) {
                                                      const date = new Date(year, month - 1, day);
                                                      if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day && date <= new Date()) {
                                                        const dateStr = date.toISOString().split('T')[0];
                                                        const age = calculateAge(dateStr);
                                                        const ageInYears = calculateAgeInYears(dateStr);
                                                        
                                                        // Check if this is the main applicant (first member) and they're under 18
                                                        const isMainApplicant = formData.householdMembers.findIndex(m => m.id === member.id) === 0;
                                                        if (isMainApplicant && ageInYears < 18) {
                                                          // Main applicant must be at least 18 years old
                                                          setBirthDateErrors(prev => ({
                                                            ...prev,
                                                            [member.id]: "The main applicant must be at least 18 years old"
                                                          }));
                                                          // Clear the birth date from form data
                                                          updateHouseholdMemberFields(member.id, {
                                                            birthDate: "",
                                                            age: ""
                                                          });
                                                          // Clear the input
                                                          setBirthDateInputs(prev => {
                                                            const newState = { ...prev };
                                                            newState[member.id] = "";
                                                            return newState;
                                                          });
                                                          return;
                                                        }
                                                        
                                                        updateHouseholdMemberFields(member.id, {
                                                          birthDate: dateStr,
                                                          age: age
                                                        });
                                                        // Clear the input state to use the formatted value
                                                        setBirthDateInputs(prev => {
                                                          const newState = { ...prev };
                                                          delete newState[member.id];
                                                          return newState;
                                                        });
                                                        return;
                                                      }
                                                    }
                                                    // Invalid date - set error and clear birth date
                                                    setBirthDateErrors(prev => ({
                                                      ...prev,
                                                      [member.id]: "Please enter a valid date in MM/DD/YYYY format"
                                                    }));
                                                    // Clear the birth date from form data
                                                    updateHouseholdMemberFields(member.id, {
                                                      birthDate: "",
                                                      age: ""
                                                    });
                                                    // Clear the input
                                                    setBirthDateInputs(prev => {
                                                      const newState = { ...prev };
                                                      newState[member.id] = "";
                                                      return newState;
                                                    });
                                                  } else if (value && value.length > 0) {
                                                    // Incomplete date - set error and clear birth date
                                                    setBirthDateErrors(prev => ({
                                                      ...prev,
                                                      [member.id]: "Please enter a valid date in MM/DD/YYYY format"
                                                    }));
                                                    // Clear the birth date from form data
                                                    updateHouseholdMemberFields(member.id, {
                                                      birthDate: "",
                                                      age: ""
                                                    });
                                                    // Clear the input
                                                    setBirthDateInputs(prev => {
                                                      const newState = { ...prev };
                                                      newState[member.id] = "";
                                                      return newState;
                                                    });
                                                  }
                                                }}
                                                placeholder="MM/DD/YYYY"
                                                maxLength={10}
                                                className={cn(
                                                  "w-full min-w-[180px] pr-10 transition-all duration-200",
                                                  (missingFields.includes(`member-${member.id}-birthDate`) || birthDateErrors[member.id]) && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500"
                                                )}
                                              />
                                              <Popover open={calendarOpen[member.id] || false} onOpenChange={(open) => setCalendarOpen(prev => ({ ...prev, [member.id]: open }))}>
                                                <PopoverTrigger asChild>
                                                  <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                                                  >
                                                    <CalendarIcon className="h-4 w-4" />
                                                  </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0" align="start">
                                                  <Calendar
                                                    mode="single"
                                                    selected={member.birthDate ? new Date(member.birthDate) : undefined}
                                                    onSelect={(date) => {
                                                      if (date) {
                                                        const dateStr = date.toISOString().split('T')[0];
                                                        const age = calculateAge(dateStr);
                                                        const ageInYears = calculateAgeInYears(dateStr);
                                                        
                                                        // Check if this is the main applicant (first member) and they're under 18
                                                        const isMainApplicant = formData.householdMembers.findIndex(m => m.id === member.id) === 0;
                                                        if (isMainApplicant && ageInYears < 18) {
                                                          // Main applicant must be at least 18 years old - set error
                                                          setBirthDateErrors(prev => ({
                                                            ...prev,
                                                            [member.id]: "The main applicant must be at least 18 years old"
                                                          }));
                                                          // Don't update the birth date
                                                          return;
                                                        }
                                                        
                                                        updateHouseholdMemberFields(member.id, {
                                                          birthDate: dateStr,
                                                          age: age
                                                        });
                                                        // Update the input display value
                                                        setBirthDateInputs(prev => ({ ...prev, [member.id]: format(date, "MM/dd/yyyy") }));
                                                        // Clear any validation error
                                                        setBirthDateErrors(prev => {
                                                          const newState = { ...prev };
                                                          delete newState[member.id];
                                                          return newState;
                                                        });
                                                        // Close calendar after selection
                                                        setCalendarOpen(prev => ({ ...prev, [member.id]: false }));
                                                      } else {
                                                        updateHouseholdMemberFields(member.id, {
                                                          birthDate: "",
                                                          age: ""
                                                        });
                                                        setBirthDateInputs(prev => {
                                                          const newState = { ...prev };
                                                          delete newState[member.id];
                                                          return newState;
                                                        });
                                                      }
                                                    }}
                                                    disabled={(date) =>
                                                      date > new Date() || date < new Date(new Date().getFullYear() - 120, 0, 1)
                                                    }
                                                    initialFocus
                                                    captionLayout="dropdown"
                                                    fromYear={1900}
                                                    toYear={new Date().getFullYear()}
                                                    classNames={{
                                                      caption: "flex justify-center pt-1 relative items-center mb-2",
                                                      caption_label: "hidden",
                                                      caption_dropdowns: "flex justify-center gap-2 items-center",
                                                      dropdown: "text-sm font-medium",
                                                      dropdown_month: "text-sm font-medium px-2 py-1",
                                                      dropdown_year: "text-sm font-medium px-2 py-1",
                                                      nav: "hidden",
                                                    }}
                                                  />
                                                </PopoverContent>
                                              </Popover>
                                            </div>
                                          </div>
                                        </TooltipTrigger>
                                        {(missingFields.includes(`member-${member.id}-birthDate`) || birthDateErrors[member.id]) && (
                                          <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                            <div className="flex items-center gap-2">
                                              <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                              <span className="text-sm text-orange-900 dark:text-orange-100">
                                                {birthDateErrors[member.id] || (member.name?.trim() 
                                                  ? `Please provide the birth date for ${member.name.trim()}` 
                                                  : "Please provide the birth date for this household member")}
                                              </span>
                                            </div>
                                          </TooltipContent>
                                        )}
                                      </Tooltip>
                                    </TooltipProvider>
                                  </TableCell>
                                  <TableCell>
                                    <Input
                                      type="text"
                                      value={member.age || ""}
                                      readOnly
                                      placeholder=""
                                      className="min-w-[140px] bg-muted cursor-not-allowed transition-all duration-200"
                                      title="Age is calculated from birth date"
                                    />
                                  </TableCell>
                                  <TableCell>
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <div className="w-full">
                                            <div className="space-y-1">
                                              <Select
                                                value={(() => {
                                                  const isMainApplicant = formData.householdMembers.findIndex(m => m.id === member.id) === 0;
                                                  if (isMainApplicant) {
                                                    return "Self"; // Always "Self" for main applicant
                                                  }
                                                  return member.relationship && ["Self", "Spouse", "Child", "Son", "Daughter", "Parent", "Father", "Mother", "Sibling", "Brother", "Sister", "Grandparent", "Grandchild", "Uncle", "Aunt", "Cousin", "Nephew", "Niece", "Other"].includes(member.relationship) ? member.relationship : (member.relationship ? "Other" : "");
                                                })()}
                                                onValueChange={(value) => {
                                                  // First member (main applicant) must always be "Self"
                                                  const isMainApplicant = formData.householdMembers.findIndex(m => m.id === member.id) === 0;
                                                  if (isMainApplicant) {
                                                    updateHouseholdMember(member.id, "relationship", "Self");
                                                    return;
                                                  }
                                                  
                                                  if (value === "Other") {
                                                    updateHouseholdMember(member.id, "relationship", "Other");
                                                  } else {
                                                    updateHouseholdMember(member.id, "relationship", value);
                                                  }
                                                }}
                                                disabled={formData.householdMembers.findIndex(m => m.id === member.id) === 0}
                                              >
                                                <SelectTrigger className={cn(
                                                  "min-w-32 transition-all duration-200 w-full",
                                                  missingFields.includes(`member-${member.id}-relationship`) && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                                  !missingFields.includes(`member-${member.id}-relationship`) && member.relationship?.trim() && "border-green-500 focus:border-green-500"
                                                )}>
                                                  <SelectValue placeholder="Select..." />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  {!formData.householdMembers.some(m => m.id !== member.id && m.relationship === "Self") && (
                                                    <SelectItem value="Self">Self</SelectItem>
                                                  )}
                                                  <SelectItem value="Spouse">Spouse</SelectItem>
                                                  <SelectItem value="Child">Child</SelectItem>
                                                  <SelectItem value="Son">Son</SelectItem>
                                                  <SelectItem value="Daughter">Daughter</SelectItem>
                                                  <SelectItem value="Parent">Parent</SelectItem>
                                                  <SelectItem value="Father">Father</SelectItem>
                                                  <SelectItem value="Mother">Mother</SelectItem>
                                                  <SelectItem value="Sibling">Sibling</SelectItem>
                                                  <SelectItem value="Brother">Brother</SelectItem>
                                                  <SelectItem value="Sister">Sister</SelectItem>
                                                  <SelectItem value="Grandparent">Grandparent</SelectItem>
                                                  <SelectItem value="Grandchild">Grandchild</SelectItem>
                                                  <SelectItem value="Uncle">Uncle</SelectItem>
                                                  <SelectItem value="Aunt">Aunt</SelectItem>
                                                  <SelectItem value="Cousin">Cousin</SelectItem>
                                                  <SelectItem value="Nephew">Nephew</SelectItem>
                                                  <SelectItem value="Niece">Niece</SelectItem>
                                                  <SelectItem value="Other">Other...</SelectItem>
                                                </SelectContent>
                                              </Select>
                                              {(member.relationship === "Other" || (member.relationship && !["Self", "Spouse", "Child", "Son", "Daughter", "Parent", "Father", "Mother", "Sibling", "Brother", "Sister", "Grandparent", "Grandchild", "Uncle", "Aunt", "Cousin", "Nephew", "Niece"].includes(member.relationship))) && formData.householdMembers.findIndex(m => m.id === member.id) !== 0 && (
                                                <Input
                                                  value={member.relationship === "Other" ? "" : member.relationship}
                                                  onChange={(e) => updateHouseholdMember(member.id, "relationship", e.target.value)}
                                                  placeholder="Type custom relationship"
                                                  required
                                                  className={cn(
                                                    "min-w-32 transition-all duration-200",
                                                    missingFields.includes(`member-${member.id}-relationship`) && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                                    !missingFields.includes(`member-${member.id}-relationship`) && member.relationship?.trim() && "border-green-500 focus:border-green-500"
                                                  )}
                                                />
                                              )}
                                            </div>
                                          </div>
                                        </TooltipTrigger>
                                        {missingFields.includes(`member-${member.id}-relationship`) && (
                                          <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                            <div className="flex items-center gap-2">
                                              <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                              <span className="text-sm text-orange-900 dark:text-orange-100">
                                                {member.name?.trim() 
                                                  ? `Please provide the relationship for ${member.name.trim()}` 
                                                  : "Please provide the relationship for this household member"}
                                              </span>
                                            </div>
                                          </TooltipContent>
                                        )}
                                      </Tooltip>
                                    </TooltipProvider>
                                  </TableCell>
                                  <TableCell>
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <div className="w-full">
                                            <Input
                                              value={member.last4SSN}
                                              onChange={(e) => {
                                                const value = e.target.value.replace(/\D/g, "").slice(0, 4);
                                                updateHouseholdMember(member.id, "last4SSN", value);
                                              }}
                                              placeholder="1234"
                                              maxLength={4}
                                              required
                                              className={cn(
                                                "w-24 transition-all duration-200",
                                                missingFields.includes(`member-${member.id}-last4SSN`) && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500",
                                                !missingFields.includes(`member-${member.id}-last4SSN`) && member.last4SSN?.length === 4 && "border-green-500 focus:border-green-500"
                                              )}
                                            />
                                          </div>
                                        </TooltipTrigger>
                                        {missingFields.includes(`member-${member.id}-last4SSN`) && (
                                          <TooltipContent side="right" className="bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700">
                                            <div className="flex items-center gap-2">
                                              <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                              <span className="text-sm text-orange-900 dark:text-orange-100">
                                                {member.name?.trim() 
                                                  ? `Please provide the last 4 digits of SSN for ${member.name.trim()}` 
                                                  : "Please provide the last 4 digits of SSN for this household member"}
                                              </span>
                                            </div>
                                          </TooltipContent>
                                        )}
                                      </Tooltip>
                                    </TooltipProvider>
                                  </TableCell>
                                  <TableCell>
                                    {formData.householdMembers.length > 1 && (
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removeHouseholdMember(member.id)}
                                        className="h-8 w-8 text-destructive hover:text-destructive"
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    )}
                                  </TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>
                      {formData.householdMembers.length > 0 && formData.householdMembers.length < 8 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={addHouseholdMember}
                          className="w-full md:w-auto"
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add Household Member
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Demographics Section */}
                  <div className="pt-6 border-t space-y-4">
                    <h3 className="text-lg font-semibold">Demographic Information</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label>Marital Status *</Label>
                        <Select
                          value={formData.maritalStatus}
                          onValueChange={(value) => setFormData(prev => ({ ...prev, maritalStatus: value }))}
                        >
                          <SelectTrigger className={cn(
                            missingFields.includes('maritalStatus') && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500"
                          )}>
                            <SelectValue placeholder="Select marital status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="married">Married</SelectItem>
                            <SelectItem value="unmarried">Unmarried</SelectItem>
                            <SelectItem value="separated">Separated</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label>Sex *</Label>
                        <Select
                          value={formData.sex}
                          onValueChange={(value) => setFormData(prev => ({ ...prev, sex: value }))}
                        >
                          <SelectTrigger className={cn(
                            missingFields.includes('sex') && "border-orange-500 focus:border-orange-500 ring-1 ring-orange-500"
                          )}>
                            <SelectValue placeholder="Select sex" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="male">Male</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label className="mb-2 block">Demographic Information * (Check as many of the following as pertains to your situation)</Label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {[
                          { value: "american-indian", label: "American Indian" },
                          { value: "alaskan-native", label: "Alaskan Native" },
                          { value: "asian-pacific", label: "Asian or Pacific Islander" },
                          { value: "african-american", label: "African American" },
                          { value: "hispanic", label: "Hispanic" },
                          { value: "white", label: "White" },
                        ].map((option) => (
                          <div key={option.value} className="flex items-center space-x-2">
                            <Checkbox
                              id={option.value}
                              checked={formData.ethnicity.includes(option.value)}
                              onCheckedChange={(checked) => {
                                setFormData(prev => ({
                                  ...prev,
                                  ethnicity: checked
                                    ? [...prev.ethnicity, option.value]
                                    : prev.ethnicity.filter(e => e !== option.value)
                                }));
                              }}
                            />
                            <Label htmlFor={option.value} className="font-normal cursor-pointer text-sm">
                              {option.label}
                            </Label>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex items-center space-x-2">
                        <Checkbox
                          id="other-ethnicity"
                          checked={formData.ethnicity.includes("other")}
                          onCheckedChange={(checked) => {
                            setFormData(prev => ({
                              ...prev,
                              ethnicity: checked
                                ? [...prev.ethnicity, "other"]
                                : prev.ethnicity.filter(e => e !== "other"),
                              otherEthnicity: checked ? prev.otherEthnicity : "",
                            }));
                          }}
                        />
                        <Label htmlFor="other-ethnicity" className="font-normal cursor-pointer text-sm">
                          Other (Specify):
                        </Label>
                        {formData.ethnicity.includes("other") && (
                          <Input
                            value={formData.otherEthnicity}
                            onChange={(e) => setFormData(prev => ({ ...prev, otherEthnicity: e.target.value }))}
                            placeholder="Specify other ethnicity"
                            className="max-w-xs"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Employment Information */}
              {currentStep === 2 && (() => {
                // Get all household members who are 18 or older
                // This automatically updates when householdMembers changes
                const adults = formData.householdMembers.filter(member => {
                  // Parse age from the age string (e.g., "25 years 3 months" or "30 years")
                  const ageStr = member.age || "0";
                  const yearsMatch = ageStr.match(/(\d+)\s*years?/);
                  const years = yearsMatch ? parseInt(yearsMatch[1]) : 0;
                  return years >= 18;
                });

                if (adults.length === 0) {
                  return (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">
                        No household members are 18 years or older. Employment information is not required.
                      </p>
                    </div>
                  );
                }

                // Get user's first name for personalization
                const applicantFirstName = formData.applicantFirstName || "";
                const greeting = applicantFirstName ? `Hey, ${applicantFirstName}!` : "Hey there!";
                
                // Get all employment missing fields for this step
                const allEmploymentMissingFields = missingFields.filter(field => field.startsWith('employment-'));

                return (
                  <div className="space-y-8">
                    {/* Inline Guidance Message */}
                    {showEmploymentGuidance && (
                      <div 
                        id="employment-guidance-message"
                        className="bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 rounded-lg p-4 mb-6 animate-in fade-in slide-in-from-top-2"
                      >
                        <div className="flex items-start gap-3">
                          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="font-semibold text-amber-900 dark:text-amber-100 mb-1">
                              {greeting}
                            </p>
                            <p className="text-sm text-amber-800 dark:text-amber-200">
                              {(() => {
                                if (guidance) return guidance;
                                const firstMissing = allEmploymentMissingFields[0];
                                if (firstMissing) {
                                  const fieldName = firstMissing.replace(`employment-${adults[0]?.id}-`, '').replace(/-/g, ' ');
                                  return `Please complete the ${fieldName} field to continue. The fields marked with red outlines need your attention.`;
                                }
                                return "Please complete all the required employment fields to continue. The fields marked with red outlines need your attention.";
                              })()}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {adults.map((member, memberIndex) => {
                      const memberEmployments = formData.employments[member.id] || {};
                      const currentEmployment = memberEmployments.current;
                      const previousEmployments = memberEmployments.previous || [];
                      
                      // Get employment missing fields for this specific member (sorted by order they appear)
                      const employmentMissingFields = allEmploymentMissingFields
                        .filter(field => field.startsWith(`employment-${member.id}-`))
                        .sort((a, b) => {
                          // Define field order
                          const fieldOrder: Record<string, number> = {
                            [`employment-${member.id}-employeeName`]: 1,
                            [`employment-${member.id}-employerName`]: 2,
                            [`employment-${member.id}-position`]: 3,
                            [`employment-${member.id}-employerAddress`]: 4,
                            [`employment-${member.id}-employerPhone`]: 5,
                            [`employment-${member.id}-timeEmployed`]: 6,
                            [`employment-${member.id}-employmentType`]: 7,
                            [`employment-${member.id}-payFrequency`]: 8,
                            [`employment-${member.id}-payRate`]: 9,
                            [`employment-${member.id}-annualIncome`]: 10,
                          };
                          return (fieldOrder[a] || 999) - (fieldOrder[b] || 999);
                        });
                      
                      // Helper to check if a field should show red outline (progressive: current + next 2)
                      const shouldShowRedOutline = (fieldId: string) => {
                        // If no missing fields detected yet and no employment data exists, show first 3 mandatory fields
                        if (employmentMissingFields.length === 0 && (!currentEmployment || (!currentEmployment.employeeName && !currentEmployment.employerName && !currentEmployment.position))) {
                          const firstThreeFields = [
                            `employment-${member.id}-employeeName`,
                            `employment-${member.id}-employerName`,
                            `employment-${member.id}-position`
                          ];
                          return firstThreeFields.includes(fieldId);
                        }
                        // Show current + next 2 missing fields with red outline
                        const fieldIndex = employmentMissingFields.indexOf(fieldId);
                        return fieldIndex >= 0 && fieldIndex < 3;
                      };

                      // Helper to update current employment
                      const updateCurrentEmployment = (field: keyof Employment, value: string) => {
                        setFormData(prev => ({
                          ...prev,
                          employments: {
                            ...prev.employments,
                            [member.id]: {
                              ...prev.employments[member.id],
                              current: {
                                ...(prev.employments[member.id]?.current || {
                                  id: `current-${member.id}`,
                                  employeeName: member.name,
                                  employerName: "",
                                  position: "",
                                  employerAddress: "",
                                  employerPhone: "",
                                  timeEmployed: "",
                                  employmentType: "",
                                  payRate: "",
                                  payFrequency: "",
                                  annualIncome: "",
                                }),
                                [field]: value,
                              },
                            },
                          },
                        }));
                      };

                      // Helper to add previous employment
                      const addPreviousEmployment = () => {
                        setFormData(prev => ({
                          ...prev,
                          employments: {
                            ...prev.employments,
                            [member.id]: {
                              ...prev.employments[member.id],
                              previous: [
                                ...(prev.employments[member.id]?.previous || []),
                                {
                                  id: `prev-${member.id}-${Date.now()}`,
                                  employeeName: member.name,
                                  employerName: "",
                                  position: "",
                                  employerAddress: "",
                                  employerPhone: "",
                                  timeEmployed: "",
                                  employmentType: "",
                                  payRate: "",
                                  payFrequency: "",
                                  annualIncome: "",
                                  noPreviousHistory: false,
                                },
                              ],
                            },
                          },
                        }));
                      };

                      // Helper to update previous employment
                      const updatePreviousEmployment = (employmentId: string, field: keyof Employment, value: string) => {
                        setFormData(prev => ({
                          ...prev,
                          employments: {
                            ...prev.employments,
                            [member.id]: {
                              ...prev.employments[member.id],
                              previous: (prev.employments[member.id]?.previous || []).map(emp =>
                                emp.id === employmentId ? { ...emp, [field]: value } : emp
                              ),
                            },
                          },
                        }));
                      };

                      // Helper to remove previous employment
                      const removePreviousEmployment = (employmentId: string) => {
                        setFormData(prev => ({
                          ...prev,
                          employments: {
                            ...prev.employments,
                            [member.id]: {
                              ...prev.employments[member.id],
                              previous: (prev.employments[member.id]?.previous || []).filter(emp => emp.id !== employmentId),
                            },
                          },
                        }));
                      };

                      // Check if time employed is less than 2 years
                      const timeEmployedValue = currentEmployment?.timeEmployed || "";
                      const timeEmployedNum = parseFloat(timeEmployedValue) || 0;
                      const isLessThan2Years = timeEmployedNum > 0 && timeEmployedNum < 2;
                      
                      // Check if "no employment" is selected
                      const hasNoEmployment = currentEmployment?.noPreviousHistory === true;

                      return (
                        <Card key={member.id} className="border-2">
                          <CardHeader>
                            <CardTitle>
                              {memberIndex === 0 ? "Applicant" : "Co-Applicant"} Employment Information: {member.name}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-6">
                            {/* No Employment Option */}
                            <div className="space-y-2 p-4 border rounded-lg bg-muted/30">
                              <div className="flex items-center space-x-3">
                                <Checkbox
                                  id={`no-employment-${member.id}`}
                                  checked={hasNoEmployment}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setFormData(prev => ({
                                        ...prev,
                                        employments: {
                                          ...prev.employments,
                                          [member.id]: {
                                            ...prev.employments[member.id],
                                            current: {
                                              id: `current-${member.id}`,
                                              employeeName: member.name,
                                              employerName: "",
                                              position: "",
                                              employerAddress: "",
                                              employerPhone: "",
                                              timeEmployed: "",
                                              employmentType: "",
                                              payRate: "",
                                              payFrequency: "",
                                              annualIncome: "",
                                              noPreviousHistory: true,
                                            },
                                            previous: [],
                                          },
                                        },
                                      }));
                                    } else {
                                      setFormData(prev => ({
                                        ...prev,
                                        employments: {
                                          ...prev.employments,
                                          [member.id]: {
                                            ...prev.employments[member.id],
                                            current: {
                                              ...(prev.employments[member.id]?.current || {
                                                id: `current-${member.id}`,
                                                employeeName: member.name,
                                                employerName: "",
                                                position: "",
                                                employerAddress: "",
                                                employerPhone: "",
                                                timeEmployed: "",
                                                employmentType: "",
                                                payRate: "",
                                                payFrequency: "",
                                                annualIncome: "",
                                              }),
                                              noPreviousHistory: false,
                                            },
                                          },
                                        },
                                      }));
                                    }
                                  }}
                                  className="mt-0.5"
                                />
                                <Label htmlFor={`no-employment-${member.id}`} className="font-normal cursor-pointer text-sm leading-normal flex-1">
                                  I certify that {member.name || "this household member"} has no current employment history/information.
                                </Label>
                              </div>
                            </div>

                            {/* Current Employment */}
                            {!hasNoEmployment && (
                              <div className="space-y-4">
                                <h4 className="font-semibold text-base">Current Employment</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <Label>Employee Name *</Label>
                                  <Input
                                    value={currentEmployment?.employeeName || member.name}
                                    onChange={(e) => {
                                      updateCurrentEmployment("employeeName", e.target.value);
                                      setShowEmploymentGuidance(false);
                                    }}
                                    placeholder="Employee name"
                                    required
                                    className={cn(
                                      shouldShowRedOutline(`employment-${member.id}-employeeName`) && "border-red-500 focus:border-red-500 ring-1 ring-red-500"
                                    )}
                                  />
                                </div>
                                <div>
                                  <Label>Employer Name *</Label>
                                  <Input
                                    value={currentEmployment?.employerName || ""}
                                    onChange={(e) => {
                                      updateCurrentEmployment("employerName", e.target.value);
                                      setShowEmploymentGuidance(false);
                                    }}
                                    placeholder="Employer name"
                                    required
                                    className={cn(
                                      shouldShowRedOutline(`employment-${member.id}-employerName`) && "border-red-500 focus:border-red-500 ring-1 ring-red-500"
                                    )}
                                  />
                                </div>
                                <div>
                                  <Label>Position *</Label>
                                  <Input
                                    value={currentEmployment?.position || ""}
                                    onChange={(e) => {
                                      updateCurrentEmployment("position", e.target.value);
                                      setShowEmploymentGuidance(false);
                                    }}
                                    placeholder="Job title/position"
                                    required
                                    className={cn(
                                      shouldShowRedOutline(`employment-${member.id}-position`) && "border-red-500 focus:border-red-500 ring-1 ring-red-500"
                                    )}
                                  />
                                </div>
                                <div>
                                  <Label>Employer Address *</Label>
                                  <Input
                                    value={currentEmployment?.employerAddress || ""}
                                    onChange={(e) => {
                                      updateCurrentEmployment("employerAddress", e.target.value);
                                      setShowEmploymentGuidance(false);
                                    }}
                                    placeholder="Enter employer address"
                                    required
                                    className={cn(
                                      shouldShowRedOutline(`employment-${member.id}-employerAddress`) && "border-red-500 focus:border-red-500 ring-1 ring-red-500"
                                    )}
                                  />
                                </div>
                                <div>
                                  <Label>Employer Phone *</Label>
                                  <Input
                                    type="tel"
                                    value={currentEmployment?.employerPhone || ""}
                                    onChange={(e) => {
                                      const formatted = formatPhoneNumber(e.target.value);
                                      updateCurrentEmployment("employerPhone", formatted);
                                      setShowEmploymentGuidance(false);
                                    }}
                                    placeholder="(XXX) XXX-XXXX"
                                    maxLength={14}
                                    required
                                    className={cn(
                                      shouldShowRedOutline(`employment-${member.id}-employerPhone`) && "border-red-500 focus:border-red-500 ring-1 ring-red-500"
                                    )}
                                  />
                                </div>
                                <div>
                                  <Label>Time Employed *</Label>
                                  <div className="space-y-1">
                                    <Input
                                      type="text"
                                      inputMode="decimal"
                                      value={currentEmployment?.timeEmployed || ""}
                                      onChange={(e) => {
                                        // Only allow numbers and decimal point
                                        const value = e.target.value.replace(/[^\d.]/g, '');
                                        // Ensure only one decimal point
                                        const parts = value.split('.');
                                        const formatted = parts.length > 2 
                                          ? parts[0] + '.' + parts.slice(1).join('')
                                          : value;
                                        updateCurrentEmployment("timeEmployed", formatted);
                                        setShowEmploymentGuidance(false);
                                      }}
                                      placeholder="e.g., 2.5 (years)"
                                      required
                                      className={cn(
                                        shouldShowRedOutline(`employment-${member.id}-timeEmployed`) && "border-red-500 focus:border-red-500 ring-1 ring-red-500"
                                      )}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                      Enter years as decimal (e.g., 1.2 = 1 year 2 months, 2.5 = 2 years 6 months)
                                    </p>
                                  </div>
                                </div>
                                <div>
                                  <Label>Employment Type *</Label>
                                  <Select
                                    value={currentEmployment?.employmentType || ""}
                                    onValueChange={(value) => {
                                      updateCurrentEmployment("employmentType", value);
                                      setShowEmploymentGuidance(false);
                                    }}
                                  >
                                    <SelectTrigger className={cn(
                                      shouldShowRedOutline(`employment-${member.id}-employmentType`) && "border-red-500 focus:border-red-500 ring-1 ring-red-500"
                                    )}>
                                      <SelectValue placeholder="Select employment type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Full-time">Full-time</SelectItem>
                                      <SelectItem value="Part-time">Part-time</SelectItem>
                                      <SelectItem value="Contract">Contract</SelectItem>
                                      <SelectItem value="Temporary">Temporary</SelectItem>
                                      <SelectItem value="Seasonal">Seasonal</SelectItem>
                                      <SelectItem value="Intern">Intern</SelectItem>
                                      <SelectItem value="Other">Other</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <Label>Pay Frequency *</Label>
                                  <Select
                                    value={currentEmployment?.payFrequency || ""}
                                    onValueChange={(value) => {
                                      updateCurrentEmployment("payFrequency", value);
                                      setShowEmploymentGuidance(false);
                                    }}
                                  >
                                    <SelectTrigger className={cn(
                                      shouldShowRedOutline(`employment-${member.id}-payFrequency`) && "border-red-500 focus:border-red-500 ring-1 ring-red-500"
                                    )}>
                                      <SelectValue placeholder="Select frequency" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Hourly">Hourly</SelectItem>
                                      <SelectItem value="Weekly">Weekly</SelectItem>
                                      <SelectItem value="Bi-weekly">Bi-weekly</SelectItem>
                                      <SelectItem value="Monthly">Monthly</SelectItem>
                                      <SelectItem value="Annual">Annual</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <Label>Pay Rate *</Label>
                                  <Input
                                    value={currentEmployment?.payRate || ""}
                                    onChange={(e) => {
                                      // Allow alphanumeric and common characters
                                      updateCurrentEmployment("payRate", e.target.value);
                                      setShowEmploymentGuidance(false);
                                    }}
                                    placeholder="e.g., $25/hour, $50,000/year, 25.50"
                                    required
                                    className={cn(
                                      shouldShowRedOutline(`employment-${member.id}-payRate`) && "border-red-500 focus:border-red-500 ring-1 ring-red-500"
                                    )}
                                  />
                                </div>
                                <div>
                                  <Label>Annual Income (gross salary, overtime, tips, bonuses, etc.) *</Label>
                                  <div className="flex items-center gap-2">
                                    <span className="text-muted-foreground">$</span>
                                    <Input
                                      type="text"
                                      inputMode="numeric"
                                      value={currentEmployment?.annualIncome || ""}
                                      onChange={(e) => {
                                        // Only allow numbers, comma, and period
                                        let value = e.target.value.replace(/[^\d,.]/g, '');
                                        // Ensure only one decimal point
                                        const parts = value.split('.');
                                        if (parts.length > 2) {
                                          value = parts[0] + '.' + parts.slice(1).join('');
                                        }
                                        updateCurrentEmployment("annualIncome", value);
                                        setShowEmploymentGuidance(false);
                                      }}
                                      placeholder="0.00"
                                      required
                                      className={cn(
                                        "flex-1",
                                        shouldShowRedOutline(`employment-${member.id}-annualIncome`) && "border-red-500 focus:border-red-500 ring-1 ring-red-500"
                                      )}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                            )}

                            {/* Previous Employment (if less than 2 years) */}
                            {!currentEmployment?.noPreviousHistory && isLessThan2Years && (() => {
                              const hasNoPreviousHistory = previousEmployments.some(emp => emp.noPreviousHistory === true);
                              const actualPreviousEmployments = previousEmployments.filter(emp => emp.noPreviousHistory !== true);
                              
                              return (
                                <div className="space-y-4 pt-4 border-t">
                                  <div className="flex items-center justify-between">
                                    <h4 className="font-semibold text-base">Previous Employment</h4>
                                    {!hasNoPreviousHistory && (
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addPreviousEmployment}
                                      >
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add Previous Employment
                                      </Button>
                                    )}
                                  </div>
                                  <p className="text-sm text-muted-foreground">
                                    Required: Employment duration is less than 2 years
                                  </p>

                                {(() => {
                                  const hasNoPreviousHistory = previousEmployments.some(emp => emp.noPreviousHistory === true);
                                  const actualPreviousEmployments = previousEmployments.filter(emp => emp.noPreviousHistory !== true);
                                  
                                  if (hasNoPreviousHistory) {
                                    return (
                                      <div className="space-y-2 p-4 border rounded-lg bg-muted/30">
                                        <div className="flex items-center space-x-3">
                                          <Checkbox
                                            id={`no-previous-employment-${member.id}`}
                                            checked={true}
                                            onCheckedChange={(checked) => {
                                              if (!checked) {
                                                // Remove the no previous history entry
                                                setFormData(prev => ({
                                                  ...prev,
                                                  employments: {
                                                    ...prev.employments,
                                                    [member.id]: {
                                                      ...prev.employments[member.id],
                                                      previous: (prev.employments[member.id]?.previous || []).filter(
                                                        emp => emp.id !== `prev-no-history-${member.id}`
                                                      ),
                                                    },
                                                  },
                                                }));
                                              }
                                            }}
                                            className="mt-0.5"
                                          />
                                          <Label htmlFor={`no-previous-employment-${member.id}`} className="font-normal cursor-pointer text-sm leading-normal flex-1">
                                            I certify that <strong>{member.name || "this household member"}</strong> has no previous employment history/information.
                                          </Label>
                                        </div>
                                      </div>
                                    );
                                  }
                                  
                                  if (actualPreviousEmployments.length === 0) {
                                    return (
                                      <div className="space-y-4">
                                        <div className="space-y-2 p-4 border rounded-lg bg-muted/30">
                                          <div className="flex items-center space-x-3">
                                            <Checkbox
                                              id={`no-previous-employment-${member.id}`}
                                              checked={false}
                                              onCheckedChange={(checked) => {
                                                if (checked) {
                                                  // Add a previous employment entry with noPreviousHistory flag
                                                  setFormData(prev => ({
                                                    ...prev,
                                                    employments: {
                                                      ...prev.employments,
                                                      [member.id]: {
                                                        ...prev.employments[member.id],
                                                        previous: [{
                                                          id: `prev-no-history-${member.id}`,
                                                          employeeName: member.name,
                                                          employerName: "",
                                                          position: "",
                                                          employerAddress: "",
                                                          employerPhone: "",
                                                          timeEmployed: "",
                                                          payRate: "",
                                                          payFrequency: "",
                                                          annualIncome: "",
                                                          noPreviousHistory: true,
                                                        }],
                                                      },
                                                    },
                                                  }));
                                                }
                                              }}
                                              className="mt-0.5"
                                            />
                                            <Label htmlFor={`no-previous-employment-${member.id}`} className="font-normal cursor-pointer text-sm leading-normal flex-1">
                                              I certify that <strong>{member.name || "this household member"}</strong> has no previous employment history/information.
                                            </Label>
                                          </div>
                                        </div>
                                        <div className="text-center py-4 text-muted-foreground">
                                          Or click "Add Previous Employment" to add previous employment information
                                        </div>
                                      </div>
                                    );
                                  }
                                  
                                  return actualPreviousEmployments.map((prevEmp, prevIndex) => (
                                  <Card key={prevEmp.id} className="bg-muted/50">
                                    <CardContent className="pt-6">
                                      <div className="flex items-center justify-between mb-4">
                                        <h5 className="font-medium">Previous Employment #{prevIndex + 1}</h5>
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="icon"
                                          onClick={() => removePreviousEmployment(prevEmp.id)}
                                          className="h-8 w-8 text-destructive"
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </Button>
                                      </div>
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                          <Label>Employee Name *</Label>
                                          <Input
                                            value={prevEmp.employeeName}
                                            onChange={(e) => updatePreviousEmployment(prevEmp.id, "employeeName", e.target.value)}
                                            required
                                          />
                                        </div>
                                        <div>
                                          <Label>Employer Name *</Label>
                                          <Input
                                            value={prevEmp.employerName}
                                            onChange={(e) => updatePreviousEmployment(prevEmp.id, "employerName", e.target.value)}
                                            required
                                          />
                                        </div>
                                        <div>
                                          <Label>Position *</Label>
                                          <Input
                                            value={prevEmp.position}
                                            onChange={(e) => updatePreviousEmployment(prevEmp.id, "position", e.target.value)}
                                            required
                                          />
                                        </div>
                                        <div>
                                          <Label>Employer Address *</Label>
                                          <Input
                                            value={prevEmp.employerAddress || ""}
                                            onChange={(e) => updatePreviousEmployment(prevEmp.id, "employerAddress", e.target.value)}
                                            placeholder="Enter employer address"
                                            required
                                          />
                                        </div>
                                        <div>
                                          <Label>Employer Phone *</Label>
                                          <Input
                                            type="tel"
                                            value={prevEmp.employerPhone || ""}
                                            onChange={(e) => {
                                              const formatted = formatPhoneNumber(e.target.value);
                                              updatePreviousEmployment(prevEmp.id, "employerPhone", formatted);
                                            }}
                                            placeholder="(XXX) XXX-XXXX"
                                            maxLength={14}
                                            required
                                          />
                                        </div>
                                        <div>
                                          <Label>Time Employed *</Label>
                                          <div className="space-y-1">
                                            <Input
                                              type="text"
                                              inputMode="decimal"
                                              value={prevEmp.timeEmployed}
                                              onChange={(e) => {
                                                // Only allow numbers and decimal point
                                                const value = e.target.value.replace(/[^\d.]/g, '');
                                                // Ensure only one decimal point
                                                const parts = value.split('.');
                                                const formatted = parts.length > 2 
                                                  ? parts[0] + '.' + parts.slice(1).join('')
                                                  : value;
                                                updatePreviousEmployment(prevEmp.id, "timeEmployed", formatted);
                                              }}
                                              placeholder="e.g., 2.5 (years)"
                                              required
                                            />
                                            <p className="text-xs text-muted-foreground">
                                              Enter years as decimal (e.g., 1.2 = 1 year 2 months, 2.5 = 2 years 6 months)
                                            </p>
                                          </div>
                                        </div>
                                        <div>
                                          <Label>Employment Type *</Label>
                                          <Select
                                            value={prevEmp.employmentType || ""}
                                            onValueChange={(value) => updatePreviousEmployment(prevEmp.id, "employmentType", value)}
                                          >
                                            <SelectTrigger>
                                              <SelectValue placeholder="Select employment type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                              <SelectItem value="Full-time">Full-time</SelectItem>
                                              <SelectItem value="Part-time">Part-time</SelectItem>
                                              <SelectItem value="Contract">Contract</SelectItem>
                                              <SelectItem value="Temporary">Temporary</SelectItem>
                                              <SelectItem value="Seasonal">Seasonal</SelectItem>
                                              <SelectItem value="Intern">Intern</SelectItem>
                                              <SelectItem value="Other">Other</SelectItem>
                                            </SelectContent>
                                          </Select>
                                        </div>
                                        <div>
                                          <Label>Pay Frequency *</Label>
                                          <Select
                                            value={prevEmp.payFrequency}
                                            onValueChange={(value) => updatePreviousEmployment(prevEmp.id, "payFrequency", value)}
                                          >
                                            <SelectTrigger>
                                              <SelectValue placeholder="Select frequency" />
                                            </SelectTrigger>
                                            <SelectContent>
                                              <SelectItem value="Hourly">Hourly</SelectItem>
                                              <SelectItem value="Weekly">Weekly</SelectItem>
                                              <SelectItem value="Bi-weekly">Bi-weekly</SelectItem>
                                              <SelectItem value="Monthly">Monthly</SelectItem>
                                              <SelectItem value="Annual">Annual</SelectItem>
                                            </SelectContent>
                                          </Select>
                                        </div>
                                        <div>
                                          <Label>Pay Rate *</Label>
                                          <Input
                                            value={prevEmp.payRate}
                                            onChange={(e) => {
                                              // Allow alphanumeric and common characters
                                              updatePreviousEmployment(prevEmp.id, "payRate", e.target.value);
                                            }}
                                            placeholder="e.g., $25/hour, $50,000/year, 25.50"
                                            required
                                          />
                                        </div>
                                        <div>
                                          <Label>Annual Income *</Label>
                                          <div className="flex items-center gap-2">
                                            <span className="text-muted-foreground">$</span>
                                            <Input
                                              type="text"
                                              inputMode="numeric"
                                              value={prevEmp.annualIncome}
                                              onChange={(e) => {
                                                let value = e.target.value.replace(/[^\d,.]/g, '');
                                                const parts = value.split('.');
                                                if (parts.length > 2) {
                                                  value = parts[0] + '.' + parts.slice(1).join('');
                                                }
                                                updatePreviousEmployment(prevEmp.id, "annualIncome", value);
                                              }}
                                              placeholder="0.00"
                                              required
                                              className="flex-1"
                                            />
                                          </div>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                  ));
                                })()}
                                </div>
                              );
                            })()}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                );
              })()}


              {/* Step 3: Financials (Household Income, Assets, Liabilities) */}
              {currentStep === 3 && (
                <div className="space-y-8">
                  {/* Household Income Section */}
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Household Income</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Including yourself, list every person in the household employed and/or receiving income.
                    </p>
                    <p className="text-sm text-muted-foreground mb-4">
                      <strong>Other Sources of Income</strong> (For ALL Household Members 18 and Over, List Business or Rental Net Income, Child Support, Alimony, Social Security, Pensions, Unemployment or Workers Compensation, Welfare Payments, etc.)
                    </p>
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-12">#</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Type of Income</TableHead>
                            <TableHead className="text-right">Gross Annual Amount</TableHead>
                            <TableHead className="w-12"></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {formData.householdIncome.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={5} className="text-center text-muted-foreground py-4">
                                No income entries yet. Click "Add Income Entry" to get started.
                              </TableCell>
                            </TableRow>
                          ) : (
                            formData.householdIncome.map((entry, index) => (
                              <TableRow key={entry.id}>
                                <TableCell className="font-medium">{index + 1}</TableCell>
                                <TableCell>
                                  <Input
                                    value={entry.name}
                                    onChange={(e) => {
                                      setFormData(prev => ({
                                        ...prev,
                                        householdIncome: prev.householdIncome.map(item =>
                                          item.id === entry.id ? { ...item, name: e.target.value } : item
                                        )
                                      }));
                                    }}
                                    placeholder="Enter name"
                                  />
                                </TableCell>
                                <TableCell>
                                  <Input
                                    value={entry.typeOfIncome}
                                    onChange={(e) => {
                                      setFormData(prev => ({
                                        ...prev,
                                        householdIncome: prev.householdIncome.map(item =>
                                          item.id === entry.id ? { ...item, typeOfIncome: e.target.value } : item
                                        )
                                      }));
                                    }}
                                    placeholder="Type of income"
                                  />
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1">
                                    <span className="text-muted-foreground">$</span>
                                    <Input
                                      type="text"
                                      inputMode="decimal"
                                      value={entry.grossAnnualAmount}
                                      onChange={(e) => {
                                        const value = e.target.value.replace(/[^\d.]/g, '');
                                        setFormData(prev => ({
                                          ...prev,
                                          householdIncome: prev.householdIncome.map(item =>
                                            item.id === entry.id ? { ...item, grossAnnualAmount: value } : item
                                          )
                                        }));
                                      }}
                                      placeholder="0.00"
                                      className="text-right"
                                    />
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                      setFormData(prev => ({
                                        ...prev,
                                        householdIncome: prev.householdIncome.filter(item => item.id !== entry.id)
                                      }));
                                    }}
                                    className="h-8 w-8 text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                          <TableRow className="bg-muted/50 font-semibold">
                            <TableCell colSpan={3} className="text-right">Total:</TableCell>
                            <TableCell className="text-right">
                              ${formData.householdIncome.reduce((sum, entry) => {
                                const amount = parseFloat(entry.grossAnnualAmount) || 0;
                                return sum + amount;
                              }, 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </TableCell>
                            <TableCell></TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          householdIncome: [...prev.householdIncome, {
                            id: `income-${Date.now()}`,
                            name: "",
                            typeOfIncome: "",
                            grossAnnualAmount: ""
                          }]
                        }));
                      }}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Income Entry
                    </Button>
                  </div>

                  {/* Assets and Asset Income Section */}
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Assets and Asset Income</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      For ALL Household Members, Including Minors, List Checking and Savings Accounts, IRA, CD, Bonds, Stocks, Equity in Properties, etc.
                    </p>
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-12">#</TableHead>
                            <TableHead>Type of Asset</TableHead>
                            <TableHead className="text-right">Asset Value</TableHead>
                            <TableHead>Bank/Account #</TableHead>
                            <TableHead className="text-right">Annual Asset Income</TableHead>
                            <TableHead className="w-12"></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {formData.assets.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={6} className="text-center text-muted-foreground py-4">
                                No asset entries yet. Click "Add Asset Entry" to get started.
                              </TableCell>
                            </TableRow>
                          ) : (
                            formData.assets.map((asset, index) => (
                              <TableRow key={asset.id}>
                                <TableCell className="font-medium">{index + 1}</TableCell>
                                <TableCell>
                                  <Input
                                    value={asset.typeOfAsset}
                                    onChange={(e) => {
                                      setFormData(prev => ({
                                        ...prev,
                                        assets: prev.assets.map(item =>
                                          item.id === asset.id ? { ...item, typeOfAsset: e.target.value } : item
                                        )
                                      }));
                                    }}
                                    placeholder="Type of asset"
                                  />
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1 justify-end">
                                    <span className="text-muted-foreground">$</span>
                                    <Input
                                      type="text"
                                      inputMode="decimal"
                                      value={asset.assetValue}
                                      onChange={(e) => {
                                        const value = e.target.value.replace(/[^\d.]/g, '');
                                        setFormData(prev => ({
                                          ...prev,
                                          assets: prev.assets.map(item =>
                                            item.id === asset.id ? { ...item, assetValue: value } : item
                                          )
                                        }));
                                      }}
                                      placeholder="0.00"
                                      className="text-right"
                                    />
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Input
                                    value={asset.bankAccountNumber}
                                    onChange={(e) => {
                                      setFormData(prev => ({
                                        ...prev,
                                        assets: prev.assets.map(item =>
                                          item.id === asset.id ? { ...item, bankAccountNumber: e.target.value } : item
                                        )
                                      }));
                                    }}
                                    onBlur={(e) => {
                                      const value = e.target.value.trim();
                                      if (value && !isValidBankAccountNumber(value)) {
                                        toast({
                                          title: "Invalid account number",
                                          description: "Please enter a valid bank account number (8-17 digits).",
                                          variant: "destructive",
                                        });
                                      }
                                    }}
                                    placeholder="Bank/Account #"
                                    className={cn(
                                      asset.bankAccountNumber && !isValidBankAccountNumber(asset.bankAccountNumber) && "border-orange-500"
                                    )}
                                  />
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1 justify-end">
                                    <span className="text-muted-foreground">$</span>
                                    <Input
                                      type="text"
                                      inputMode="decimal"
                                      value={asset.annualAssetIncome}
                                      onChange={(e) => {
                                        const value = e.target.value.replace(/[^\d.]/g, '');
                                        setFormData(prev => ({
                                          ...prev,
                                          assets: prev.assets.map(item =>
                                            item.id === asset.id ? { ...item, annualAssetIncome: value } : item
                                          )
                                        }));
                                      }}
                                      placeholder="0.00"
                                      className="text-right"
                                    />
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                      setFormData(prev => ({
                                        ...prev,
                                        assets: prev.assets.filter(item => item.id !== asset.id)
                                      }));
                                    }}
                                    className="h-8 w-8 text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                          <TableRow className="bg-muted/50 font-semibold">
                            <TableCell colSpan={2} className="text-right">Total:</TableCell>
                            <TableCell className="text-right">
                              ${formData.assets.reduce((sum, asset) => {
                                const value = parseFloat(asset.assetValue) || 0;
                                return sum + value;
                              }, 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </TableCell>
                            <TableCell></TableCell>
                            <TableCell className="text-right">
                              ${formData.assets.reduce((sum, asset) => {
                                const income = parseFloat(asset.annualAssetIncome) || 0;
                                return sum + income;
                              }, 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </TableCell>
                            <TableCell></TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          assets: [...prev.assets, {
                            id: `asset-${Date.now()}`,
                            typeOfAsset: "",
                            assetValue: "",
                            bankAccountNumber: "",
                            annualAssetIncome: ""
                          }]
                        }));
                      }}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Asset Entry
                    </Button>
                  </div>

                  {/* Liabilities Section */}
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Liabilities</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      For ALL Household Members 18 and Over, List Credit Card Debt, and Auto, real Estate and Mortgage Loans, etc.
                    </p>
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-12">#</TableHead>
                            <TableHead>Type Credit/Loan</TableHead>
                            <TableHead>Creditors Name</TableHead>
                            <TableHead className="text-right">Balance Owed</TableHead>
                            <TableHead className="text-right">Monthly Payment</TableHead>
                            <TableHead className="w-12"></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {formData.liabilities.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={6} className="text-center text-muted-foreground py-4">
                                No liability entries yet. Click "Add Liability Entry" to get started.
                              </TableCell>
                            </TableRow>
                          ) : (
                            formData.liabilities.map((liability, index) => (
                              <TableRow key={liability.id}>
                                <TableCell className="font-medium">{index + 1}</TableCell>
                                <TableCell>
                                  <Input
                                    value={liability.typeCreditLoan}
                                    onChange={(e) => {
                                      setFormData(prev => ({
                                        ...prev,
                                        liabilities: prev.liabilities.map(item =>
                                          item.id === liability.id ? { ...item, typeCreditLoan: e.target.value } : item
                                        )
                                      }));
                                    }}
                                    placeholder="Type of credit/loan"
                                  />
                                </TableCell>
                                <TableCell>
                                  <Input
                                    value={liability.creditorsName}
                                    onChange={(e) => {
                                      setFormData(prev => ({
                                        ...prev,
                                        liabilities: prev.liabilities.map(item =>
                                          item.id === liability.id ? { ...item, creditorsName: e.target.value } : item
                                        )
                                      }));
                                    }}
                                    placeholder="Creditor's name"
                                  />
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1 justify-end">
                                    <span className="text-muted-foreground">$</span>
                                    <Input
                                      type="text"
                                      inputMode="decimal"
                                      value={liability.balanceOwed}
                                      onChange={(e) => {
                                        const value = e.target.value.replace(/[^\d.]/g, '');
                                        setFormData(prev => ({
                                          ...prev,
                                          liabilities: prev.liabilities.map(item =>
                                            item.id === liability.id ? { ...item, balanceOwed: value } : item
                                          )
                                        }));
                                      }}
                                      placeholder="0.00"
                                      className="text-right"
                                    />
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1 justify-end">
                                    <span className="text-muted-foreground">$</span>
                                    <Input
                                      type="text"
                                      inputMode="decimal"
                                      value={liability.monthlyPayment}
                                      onChange={(e) => {
                                        const value = e.target.value.replace(/[^\d.]/g, '');
                                        setFormData(prev => ({
                                          ...prev,
                                          liabilities: prev.liabilities.map(item =>
                                            item.id === liability.id ? { ...item, monthlyPayment: value } : item
                                          )
                                        }));
                                      }}
                                      placeholder="0.00"
                                      className="text-right"
                                    />
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                      setFormData(prev => ({
                                        ...prev,
                                        liabilities: prev.liabilities.filter(item => item.id !== liability.id)
                                      }));
                                    }}
                                    className="h-8 w-8 text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                          <TableRow className="bg-muted/50 font-semibold">
                            <TableCell colSpan={4} className="text-right">Total Annual Payments:</TableCell>
                            <TableCell className="text-right">
                              ${(formData.liabilities.reduce((sum, liability) => {
                                const monthly = parseFloat(liability.monthlyPayment) || 0;
                                return sum + (monthly * 12);
                              }, 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </TableCell>
                            <TableCell></TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          liabilities: [...prev.liabilities, {
                            id: `liability-${Date.now()}`,
                            typeCreditLoan: "",
                            creditorsName: "",
                            balanceOwed: "",
                            monthlyPayment: ""
                          }]
                        }));
                      }}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Liability Entry
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 4: Property & HOA */}
              {currentStep === 4 && (
                <div className="space-y-8">
                  {/* Property Ownership */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Property Ownership</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="ownFreeClear">Do you own your home free and clear? *</Label>
                        <Select
                          value={formData.ownFreeClear}
                          onValueChange={(value) => setFormData(prev => ({ ...prev, ownFreeClear: value }))}
                        >
                          <SelectTrigger id="ownFreeClear">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Yes</SelectItem>
                            <SelectItem value="no">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {formData.ownFreeClear === "no" && (
                        <>
                          <div>
                            <Label htmlFor="lender">Lender (To whom do you make your house payments?) *</Label>
                            <Input
                              id="lender"
                              value={formData.lender}
                              onChange={(e) => setFormData(prev => ({ ...prev, lender: e.target.value }))}
                              placeholder="Enter lender name"
                            />
                          </div>
                          <div>
                            <Label htmlFor="monthlyPayment">Monthly Payment *</Label>
                            <div className="flex items-center gap-1">
                              <span className="text-muted-foreground">$</span>
                              <Input
                                id="monthlyPayment"
                                type="text"
                                inputMode="decimal"
                                value={formData.monthlyPayment}
                                onChange={(e) => {
                                  const value = e.target.value.replace(/[^\d.]/g, '');
                                  setFormData(prev => ({ ...prev, monthlyPayment: value }));
                                }}
                                placeholder="0.00"
                              />
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="loanNumber">Loan # *</Label>
                            <Input
                              id="loanNumber"
                              value={formData.loanNumber}
                              onChange={(e) => setFormData(prev => ({ ...prev, loanNumber: e.target.value }))}
                              placeholder="Enter loan number"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* HOA Information */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">HOA / Maintenance Association</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="hoaName">Name of HOA / Maintenance Association *</Label>
                        <Input
                          id="hoaName"
                          value={formData.hoaName}
                          onChange={(e) => setFormData(prev => ({ ...prev, hoaName: e.target.value }))}
                          placeholder="Enter HOA name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="hoaMonthlyFee">Monthly Payment Amount *</Label>
                        <div className="flex items-center gap-1">
                          <span className="text-muted-foreground">$</span>
                          <Input
                            id="hoaMonthlyFee"
                            type="text"
                            inputMode="decimal"
                            value={formData.hoaMonthlyFee}
                            onChange={(e) => {
                              const value = e.target.value.replace(/[^\d.]/g, '');
                              setFormData(prev => ({ ...prev, hoaMonthlyFee: value }));
                            }}
                            placeholder="0.00"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="hoaPhone">Phone *</Label>
                        <Input
                          id="hoaPhone"
                          type="tel"
                          value={formData.hoaPhone}
                          onChange={(e) => {
                            const formatted = formatPhoneNumber(e.target.value);
                            setFormData(prev => ({ ...prev, hoaPhone: formatted }));
                          }}
                          placeholder="(XXX) XXX-XXXX"
                          maxLength={14}
                        />
                      </div>
                      <div>
                        <Label htmlFor="specialAssessmentFee">Special Assessment Fee *</Label>
                        <div className="flex items-center gap-1">
                          <span className="text-muted-foreground">$</span>
                          <Input
                            id="specialAssessmentFee"
                            type="text"
                            inputMode="decimal"
                            value={formData.specialAssessmentFee}
                            onChange={(e) => {
                              const value = e.target.value.replace(/[^\d.]/g, '');
                              setFormData(prev => ({ ...prev, specialAssessmentFee: value }));
                            }}
                            placeholder="0.00"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Property Status */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Property Status</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="hasLiens">Do you have any liens on your property? *</Label>
                        <Select
                          value={formData.hasLiens}
                          onValueChange={(value) => setFormData(prev => ({ ...prev, hasLiens: value }))}
                        >
                          <SelectTrigger id="hasLiens">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Yes</SelectItem>
                            <SelectItem value="no">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="inForeclosure">Is your home in foreclosure? *</Label>
                        <Select
                          value={formData.inForeclosure}
                          onValueChange={(value) => setFormData(prev => ({ ...prev, inForeclosure: value }))}
                        >
                          <SelectTrigger id="inForeclosure">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Yes</SelectItem>
                            <SelectItem value="no">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="forSale">Is your home for sale? *</Label>
                        <Select
                          value={formData.forSale}
                          onValueChange={(value) => setFormData(prev => ({ ...prev, forSale: value }))}
                        >
                          <SelectTrigger id="forSale">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Yes</SelectItem>
                            <SelectItem value="no">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="forRent">Is your home for rent? *</Label>
                        <Select
                          value={formData.forRent}
                          onValueChange={(value) => setFormData(prev => ({ ...prev, forRent: value }))}
                        >
                          <SelectTrigger id="forRent">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Yes</SelectItem>
                            <SelectItem value="no">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Homeowner's Insurance */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Homeowner's Insurance / Master Policy</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="hasHomeownersInsurance">Do you have Homeowner's Insurance/Master Policy? *</Label>
                        <Select
                          value={formData.hasHomeownersInsurance}
                          onValueChange={(value) => setFormData(prev => ({ ...prev, hasHomeownersInsurance: value }))}
                        >
                          <SelectTrigger id="hasHomeownersInsurance">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Yes</SelectItem>
                            <SelectItem value="no">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {formData.hasHomeownersInsurance === "yes" && (
                        <>
                          <div>
                            <Label htmlFor="homeownersInsuranceCompany">Company Name *</Label>
                            <Input
                              id="homeownersInsuranceCompany"
                              value={formData.homeownersInsuranceCompany}
                              onChange={(e) => setFormData(prev => ({ ...prev, homeownersInsuranceCompany: e.target.value }))}
                              placeholder="Enter insurance company name"
                            />
                          </div>
                          <div>
                            <Label htmlFor="homeownersInsurancePhone">Phone Number *</Label>
                            <Input
                              id="homeownersInsurancePhone"
                              type="tel"
                              value={formData.homeownersInsurancePhone}
                              onChange={(e) => {
                                const formatted = formatPhoneNumber(e.target.value);
                                setFormData(prev => ({ ...prev, homeownersInsurancePhone: formatted }));
                              }}
                              placeholder="(XXX) XXX-XXXX"
                              maxLength={14}
                            />
                          </div>
                          <div>
                            <Label htmlFor="homeownersInsurancePolicyNumber">Policy Number *</Label>
                            <Input
                              id="homeownersInsurancePolicyNumber"
                              value={formData.homeownersInsurancePolicyNumber}
                              onChange={(e) => setFormData(prev => ({ ...prev, homeownersInsurancePolicyNumber: e.target.value }))}
                              placeholder="Enter policy number"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Flood Insurance */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Flood Insurance / Master Policy</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="hasFloodInsurance">Do you have Flood Insurance/Master Policy? *</Label>
                        <Select
                          value={formData.hasFloodInsurance}
                          onValueChange={(value) => setFormData(prev => ({ ...prev, hasFloodInsurance: value }))}
                        >
                          <SelectTrigger id="hasFloodInsurance">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Yes</SelectItem>
                            <SelectItem value="no">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {formData.hasFloodInsurance === "yes" && (
                        <>
                          <div>
                            <Label htmlFor="floodInsuranceCompany">Company Name *</Label>
                            <Input
                              id="floodInsuranceCompany"
                              value={formData.floodInsuranceCompany}
                              onChange={(e) => setFormData(prev => ({ ...prev, floodInsuranceCompany: e.target.value }))}
                              placeholder="Enter insurance company name"
                            />
                          </div>
                          <div>
                            <Label htmlFor="floodInsurancePhone">Phone Number *</Label>
                            <Input
                              id="floodInsurancePhone"
                              type="tel"
                              value={formData.floodInsurancePhone}
                              onChange={(e) => {
                                const formatted = formatPhoneNumber(e.target.value);
                                setFormData(prev => ({ ...prev, floodInsurancePhone: formatted }));
                              }}
                              placeholder="(XXX) XXX-XXXX"
                              maxLength={14}
                            />
                          </div>
                          <div>
                            <Label htmlFor="floodInsurancePolicyNumber">Policy Number *</Label>
                            <Input
                              id="floodInsurancePolicyNumber"
                              value={formData.floodInsurancePolicyNumber}
                              onChange={(e) => setFormData(prev => ({ ...prev, floodInsurancePolicyNumber: e.target.value }))}
                              placeholder="Enter policy number"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 5: Scope of Work */}
              {currentStep === 5 && (
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="scopeOfWork">Describe Improvements including the 40-year Certification and any other recertifications (if applicable) for Special Assessment Financing *</Label>
                    <Textarea
                      id="scopeOfWork"
                      rows={8}
                      value={formData.scopeOfWork || ""}
                      onChange={(e) => setFormData(prev => ({ ...prev, scopeOfWork: e.target.value }))}
                      placeholder="Describe the improvements and certifications including 40-year Certification and any other recertifications (if applicable) for Special Assessment Financing"
                      className="min-h-[200px]"
                    />
                    <p className="text-sm text-muted-foreground mt-2">
                      Please provide a detailed description of the improvements and certifications, including the 40-year Certification and any other recertifications if applicable.
                    </p>
                  </div>
                </div>
              )}

              {/* Step 10: Document Checklist */}
              {currentStep === 10 && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="doc1" />
                      <Label htmlFor="doc1" className="font-normal cursor-pointer">Government ID</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="doc2" />
                      <Label htmlFor="doc2" className="font-normal cursor-pointer">Proof of Ownership</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="doc3" />
                      <Label htmlFor="doc3" className="font-normal cursor-pointer">Income Documentation</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="doc4" />
                      <Label htmlFor="doc4" className="font-normal cursor-pointer">Bank Statements</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="doc5" />
                      <Label htmlFor="doc5" className="font-normal cursor-pointer">Mortgage + HOA</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="doc6" />
                      <Label htmlFor="doc6" className="font-normal cursor-pointer">Insurance + Utilities</Label>
                    </div>
                  </div>
                  <Button variant="outline">Upload Documents</Button>
                </div>
              )}

              {/* Step 6: Digital Signatures */}
              {currentStep === 6 && (
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Authorization for Release of Information</CardTitle>
                      <CardDescription>Please review and sign electronically.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div>
                        <Label htmlFor="signature1">Signature</Label>
                        <Input id="signature1" placeholder="Type full legal name" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Media Release</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="mediaRelease" />
                        <Label htmlFor="mediaRelease" className="font-normal cursor-pointer">
                          I agree to the media release terms.
                        </Label>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>SSN Collection Policy</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="ssnPolicy" />
                        <Label htmlFor="ssnPolicy" className="font-normal cursor-pointer">
                          I acknowledge the SSN policy.
                        </Label>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Perjury Statement</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="perjury" />
                        <Label htmlFor="perjury" className="font-normal cursor-pointer">
                          I certify under penalty of perjury.
                        </Label>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Lead-Based Paint Acknowledgement</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="leadPaint" />
                        <Label htmlFor="leadPaint" className="font-normal cursor-pointer">
                          I received the Renovate Right brochure.
                        </Label>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Navigation Buttons at Bottom */}
          <div className="mt-6 pt-6 border-t flex items-center justify-between gap-4 transition-all duration-200">
            <Button 
              variant="outline" 
              onClick={onBack}
              className="transition-all duration-200 hover:scale-105"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Program Info
            </Button>
            <div className="flex gap-3">
              {currentStep === 1 && (
                <Button 
                  variant="outline" 
                  onClick={() => handlePrintStep(1)}
                  className="transition-all duration-200 hover:scale-105"
                >
                  <Printer className="mr-2 h-4 w-4" />
                  Print Step 1 PDF
                </Button>
              )}
              <Button 
                variant="ghost" 
                onClick={handleSaveDraft}
                className="transition-all duration-200 hover:scale-105"
              >
                <Save className="mr-2 h-4 w-4" />
                Save Draft
              </Button>
              {currentStep > 1 && (
                <Button 
                  variant="outline" 
                  onClick={handlePrev}
                  className="transition-all duration-200 hover:scale-105"
                >
                  {t("app.previous")}
                </Button>
              )}
              {currentStep < STEPS.length ? (
                <Button 
                  onClick={(e) => {
                    if (!validateStep(currentStep)) {
                      // For Employment step, show inline guidance
                      if (currentStep === 2) {
                        setShowEmploymentGuidance(true);
                        setTimeout(() => {
                          const guidanceElement = document.getElementById('employment-guidance-message');
                          if (guidanceElement) {
                            guidanceElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }
                        }, 100);
                      }
                      e.preventDefault();
                      return;
                    }
                    handleNext();
                  }}
                  disabled={!validateStep(currentStep)}
                  className="transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  Continue
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button 
                  onClick={handlePrintComplete}
                  className="transition-all duration-200 hover:scale-105"
                >
                  <Printer className="mr-2 h-4 w-4" />
                  Print Complete Application
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Address Validation Dialog */}
      <AlertDialog open={showAddressSuggestion} onOpenChange={setShowAddressSuggestion}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Address Suggestion</AlertDialogTitle>
            <AlertDialogDescription>
              We found a suggested address that may be more accurate. Would you like to use it?
            </AlertDialogDescription>
          </AlertDialogHeader>
          {suggestedAddress && (
            <div className="space-y-2 py-4">
              <div>
                <strong>Your entered address:</strong>
                <p className="text-sm text-muted-foreground">
                  {formData.streetAddress}
                  {formData.addressLine2 && `, ${formData.addressLine2}`}
                  <br />
                  {formData.city}, {formData.state} {formData.zipCode}
                </p>
              </div>
              <div>
                <strong>Suggested address:</strong>
                <p className="text-sm">
                  {suggestedAddress.streetAddress}
                  {suggestedAddress.addressLine2 && `, ${suggestedAddress.addressLine2}`}
                  <br />
                  {suggestedAddress.city}, {suggestedAddress.state} {suggestedAddress.zipCode}
                </p>
              </div>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowAddressSuggestion(false)}>
              Keep My Address
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (suggestedAddress) {
                  setFormData(prev => ({
                    ...prev,
                    streetAddress: suggestedAddress!.streetAddress,
                    addressLine2: suggestedAddress!.addressLine2 || prev.addressLine2,
                    city: suggestedAddress!.city,
                    state: suggestedAddress!.state,
                    zipCode: suggestedAddress!.zipCode,
                  }));
                  setValidationErrors({});
                  toast({
                    title: "Address updated",
                    description: "Your address has been updated to the suggested address.",
                  });
                }
                setShowAddressSuggestion(false);
              }}
            >
              Use Suggested Address
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default ApplicationWizard;
