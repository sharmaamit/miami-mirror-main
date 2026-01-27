import { createContext, useContext, useState, ReactNode } from "react";

export type Language = "en" | "es" | "ht"; // English, Spanish, Haitian Creole

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation files
const translations: Record<Language, Record<string, string>> = {
  en: {
    // Eligibility Checker
    "eligibility.title": "Check Your Eligibility",
    "eligibility.subtitle": "Let's see if you qualify for the Condo Special Assessment Program",
    "eligibility.householdSize": "What is your household size?",
    "eligibility.annualIncome": "What is your annual household income?",
    "eligibility.primaryResidence": "Is this your primary residence?",
    "eligibility.homestead": "Is this property your homestead?",
    "eligibility.investment": "Is this an investment property?",
    "eligibility.continue": "Continue",
    "eligibility.back": "Back",
    "eligibility.qualified": "You May Qualify!",
    "eligibility.qualified.message": "Based on your answers, you may be eligible for the program. Let's start your application.",
    "eligibility.notQualified": "You May Not Qualify",
    "eligibility.notQualified.message": "Based on your answers, you may not meet the eligibility requirements. Please review the program requirements or contact us for assistance.",
    "eligibility.startApplication": "Start Your Application",
    "eligibility.contactUs": "Contact Us",
    
    // Application
    "app.welcome": "Condo Loan Management Application",
    "app.subtitle": "We're here to help you through every step",
    "app.saveDraft": "Save Progress",
    "app.next": "Continue",
    "app.previous": "Go Back",
    "app.submit": "Submit Application",
    "app.step": "Step",
    "app.of": "of",
    "app.autosave": "Your progress is saved automatically",
    
    // Steps - Based on actual PDF form structure
    "step.applicant": "Your Information",
    "step.employment": "Employment",
    "step.income": "Other Income",
    "step.assets": "Assets",
    "step.liabilities": "Debts & Payments",
    "step.property": "Property Details",
    "step.scope": "Work Description",
    "step.signatures": "Review & Sign",
  },
  es: {
    // Eligibility Checker
    "eligibility.title": "Verifique Su Elegibilidad",
    "eligibility.subtitle": "Veamos si califica para el Programa de Evaluación Especial de Condominios",
    "eligibility.householdSize": "¿Cuál es el tamaño de su hogar?",
    "eligibility.annualIncome": "¿Cuál es su ingreso familiar anual?",
    "eligibility.primaryResidence": "¿Es esta su residencia principal?",
    "eligibility.homestead": "¿Es esta propiedad su hogar familiar?",
    "eligibility.investment": "¿Es esta una propiedad de inversión?",
    "eligibility.continue": "Continuar",
    "eligibility.back": "Atrás",
    "eligibility.qualified": "¡Puede Calificar!",
    "eligibility.qualified.message": "Según sus respuestas, puede ser elegible para el programa. Comencemos con su solicitud.",
    "eligibility.notQualified": "Puede No Calificar",
    "eligibility.notQualified.message": "Según sus respuestas, es posible que no cumpla con los requisitos de elegibilidad. Por favor revise los requisitos del programa o contáctenos para obtener ayuda.",
    "eligibility.startApplication": "Iniciar Su Solicitud",
    "eligibility.contactUs": "Contáctenos",
    
    // Application
    "app.welcome": "Aplicación de Gestión de Préstamos para Condominios",
    "app.subtitle": "Estamos aquí para ayudarlo en cada paso",
    "app.saveDraft": "Guardar Progreso",
    "app.next": "Continuar",
    "app.previous": "Volver",
    "app.submit": "Enviar Solicitud",
    "app.step": "Paso",
    "app.of": "de",
    "app.autosave": "Su progreso se guarda automáticamente",
    
    // Steps - Based on actual PDF form structure
    "step.applicant": "Su Información",
    "step.employment": "Empleo",
    "step.income": "Otros Ingresos",
    "step.assets": "Activos",
    "step.liabilities": "Deudas y Pagos",
    "step.property": "Detalles de Propiedad",
    "step.scope": "Descripción del Trabajo",
    "step.signatures": "Revisar y Firmar",
  },
  ht: {
    // Eligibility Checker
    "eligibility.title": "Tcheke Egalite Ou",
    "eligibility.subtitle": "Ann wè si ou kalifye pou Pwogram Evalyasyon Espesyal Kondominyòm",
    "eligibility.householdSize": "Ki gwosè kay ou?",
    "eligibility.annualIncome": "Ki revni anyèl kay ou?",
    "eligibility.primaryResidence": "Èske sa se rezidans prensipal ou?",
    "eligibility.homestead": "Èske pwopriyete sa a se kay fanmi ou?",
    "eligibility.investment": "Èske sa se yon pwopriyete envestisman?",
    "eligibility.continue": "Kontinye",
    "eligibility.back": "Retounen",
    "eligibility.qualified": "Ou Ka Kalifye!",
    "eligibility.qualified.message": "Dapre repons ou yo, ou ka kalifye pou pwogram nan. Ann kòmanse aplikasyon ou.",
    "eligibility.notQualified": "Ou Ka Pa Kalifye",
    "eligibility.notQualified.message": "Dapre repons ou yo, ou ka pa satisfè kondisyon yo. Tanpri revize kondisyon pwogram nan oswa kontakte nou pou asistans.",
    "eligibility.startApplication": "Kòmanse Aplikasyon Ou",
    "eligibility.contactUs": "Kontakte Nou",
    
    // Application
    "app.welcome": "Aplikasyon Jestion Prè Kondominyòm",
    "app.subtitle": "Nou la pou ede ou nan chak etap",
    "app.saveDraft": "Sove Pwogrè",
    "app.next": "Kontinye",
    "app.previous": "Retounen",
    "app.submit": "Soumèt Aplikasyon",
    "app.step": "Etap",
    "app.of": "nan",
    "app.autosave": "Pwogrè ou an sove otomatikman",
    
    // Steps - Based on actual PDF form structure
    "step.applicant": "Enfòmasyon Ou",
    "step.employment": "Travay",
    "step.income": "Lòt Revni",
    "step.assets": "Byen",
    "step.liabilities": "Dèt ak Peman",
    "step.property": "Detay Pwopriyete",
    "step.scope": "Deskripsyon Travay",
    "step.signatures": "Revize ak Siye",
  },
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>("en");

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
};
