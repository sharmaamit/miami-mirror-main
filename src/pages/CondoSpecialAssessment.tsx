import { useState, useEffect } from "react";
import Layout from "@/components/layout/Layout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import ApplicationWizard from "@/components/condo/ApplicationWizard";
import EligibilityChecker from "@/components/condo/EligibilityChecker";
import { 
  DollarSign, Calendar, Percent, Users, Home, FileText, 
  CheckCircle2, Phone, Mail, MapPin, Clock, ArrowRight,
  Building, AlertCircle, Info, Trash2, RotateCcw
} from "lucide-react";
import { hasApplicationInProgress, generateConfirmationNumber, saveConfirmationNumber, clearApplicationData, getConfirmationNumber } from "@/utils/confirmationNumber";

interface EligibilityData {
  householdSize: number;
  annualIncome: number;
  primaryResidence: string;
  homestead: string;
  investment: string;
}

const CondoSpecialAssessment = () => {
  const [showEligibility, setShowEligibility] = useState(false);
  const [showApplication, setShowApplication] = useState(false);
  const [eligibilityData, setEligibilityData] = useState<EligibilityData | null>(null);
  const [hasApplication, setHasApplication] = useState(false);
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);

  // Check if application exists on mount and when application state changes
  useEffect(() => {
    const checkApplication = () => {
      const inProgress = hasApplicationInProgress();
      setHasApplication(inProgress);
      
      // If application exists but no confirmation number, generate one (for existing applications)
      if (inProgress && !getConfirmationNumber()) {
        const confirmationNumber = generateConfirmationNumber();
        saveConfirmationNumber(confirmationNumber);
      }
    };
    
    checkApplication();
    
    // Listen for storage changes (in case user opens app in another tab)
    const handleStorageChange = () => {
      checkApplication();
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [showApplication]);

  if (showApplication) {
    return <ApplicationWizard onBack={() => {
      setShowApplication(false);
      // Refresh application status when returning from wizard
      setHasApplication(hasApplicationInProgress());
    }} eligibilityData={eligibilityData} />;
  }

  if (showEligibility) {
    return (
      <Layout>
        <EligibilityChecker
          onQualified={(data) => {
            setEligibilityData(data);
            // Ensure confirmation number exists before starting application
            if (!getConfirmationNumber()) {
              const confirmationNumber = generateConfirmationNumber();
              saveConfirmationNumber(confirmationNumber);
            }
            setShowApplication(true);
          }}
          onBack={() => setShowEligibility(false)}
        />
      </Layout>
    );
  }

  const incomeLimits = [
    { householdSize: "1 Person", income: "$95,620" },
    { householdSize: "2 Persons", income: "$109,200" },
    { householdSize: "3 Persons", income: "$122,920" },
    { householdSize: "4 Persons", income: "$136,500" },
  ];

  const quickFacts = [
    {
      icon: DollarSign,
      title: "Up to $50,000",
      description: "Maximum loan amount",
      color: "text-green-600"
    },
    {
      icon: Calendar,
      title: "40 Years",
      description: "Repayment term",
      color: "text-blue-600"
    },
    {
      icon: Percent,
      title: "0% Interest",
      description: "For moderate income families",
      color: "text-purple-600"
    },
    {
      icon: Users,
      title: "140% AMI",
      description: "Maximum income limit",
      color: "text-orange-600"
    },
  ];

  const documentCategories = [
    {
      category: "Identity & Citizenship",
      items: [
        "Valid Florida driver's license or State ID card for adults",
        "Copy of social security cards for applicant and co-applicant only",
        "Proof of US citizenship or current permanent legal residency",
        "Birth certificates for all household members regardless of age (No birth cards accepted)"
      ]
    },
    {
      category: "Property & Ownership",
      items: [
        "Warranty Deed, Quit Claim Deed or other evidence of ownership of the property",
        "Copy of current mortgage statement (mortgage must be current, no coupons accepted)",
        "Copy of current HOA Fees",
        "Mortgage payments and HOA/Maintenance fees must be current"
      ]
    },
    {
      category: "Income Documentation",
      items: [
        "Last four paystubs",
        "Unemployment compensation (if applicable)",
        "Valid social security award letter",
        "Evidence of pensions, child support/alimony payments (if applicable)",
        "Last 2 years Federal Income Tax Returns including W-2s, all pages and schedules",
        "Current SSA-1099 form",
        "Most current 3 months bank statements for all accounts (must reflect monthly balances)"
      ]
    },
    {
      category: "Insurance & Utilities",
      items: [
        "Proof of hazard insurance",
        "Flood insurance (if applicable)",
        "Copy of last utility bills (electric and water bill)"
      ]
    },
    {
      category: "Other Documents",
      items: [
        "Copy of Discharged Bankruptcy including all schedules and pages (if applicable)",
        "Divorce Decree and/or Death Certificate (if applicable)"
      ]
    }
  ];

  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Housing and Community Development", href: "/" },
          { label: "Condo Special Assessment Program" },
        ]}
      />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary via-primary/90 to-secondary py-16 text-white">
        <div className="gov-container">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold font-heading mb-4">
              Condo Special Assessment Program
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-white/90">
              Up to $50,000 in assistance for qualifying condominium owners facing special assessments
            </p>
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              <Badge variant="secondary" className="text-base px-4 py-2 bg-white/20 text-white border-white/30">
                Up to $50,000
              </Badge>
              <Badge variant="secondary" className="text-base px-4 py-2 bg-white/20 text-white border-white/30">
                40-Year Term
              </Badge>
              <Badge variant="secondary" className="text-base px-4 py-2 bg-white/20 text-white border-white/30">
                0% Interest Available
              </Badge>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              {hasApplication ? (
                <>
                  <Button
                    onClick={() => {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                      setShowApplication(true);
                    }}
                    size="lg"
                    className="text-lg px-8 py-6 bg-white text-primary hover:bg-white/90 shadow-xl"
                  >
                    <RotateCcw className="mr-2 h-5 w-5" />
                    Continue Application
                  </Button>
                  <Button
                    onClick={() => setShowDiscardDialog(true)}
                    size="lg"
                    variant="outline"
                    className="text-lg px-8 py-6 bg-white/10 text-white border-white/30 hover:bg-white/20 shadow-xl"
                  >
                    <Trash2 className="mr-2 h-5 w-5" />
                    Discard & Start New
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => {
                    // Generate confirmation number when starting new application
                    const confirmationNumber = generateConfirmationNumber();
                    saveConfirmationNumber(confirmationNumber);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    setShowEligibility(true);
                  }}
                  size="lg"
                  className="text-lg px-8 py-6 bg-white text-primary hover:bg-white/90 shadow-xl"
                >
                  Start Application
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Facts Cards */}
      <section className="py-12 bg-muted/30">
        <div className="gov-container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickFacts.map((fact, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-center mb-2">
                    <div className={`p-3 rounded-full bg-primary/10 ${fact.color}`}>
                      <fact.icon className="h-6 w-6" />
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-bold">{fact.title}</CardTitle>
                  <CardDescription className="text-sm mt-2">{fact.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <div className="gov-container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            {/* Program Overview */}
            <section>
              <h2 className="text-3xl font-bold font-heading text-foreground mb-6 flex items-center gap-3">
                <Info className="h-8 w-8 text-primary" />
                Program Overview
              </h2>
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold font-heading text-primary mb-2">What is this program?</h3>
                      <p className="text-muted-foreground">
                        The Condo Special Assessment Program provides financial assistance to qualifying condominium owners 
                        facing special assessments. The program addresses physical damage to condominiums and helps homeowners 
                        maintain their primary residence.
                      </p>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold font-heading text-primary mb-2">Who is eligible?</h3>
                      <p className="text-muted-foreground">
                        Qualifying owners making less than 140% of the area median income (AMI) can get up to $50,000 in 
                        assistance. The homeowner must reside in the unit and it must be their primary residence and homestead. 
                        Investment owners are not eligible for program assistance.
                      </p>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold font-heading text-primary mb-2">What does it cover?</h3>
                      <p className="text-muted-foreground">
                        The program will address physical damage to the condominium. Rehabilitation funds will be payable 
                        directly to the Condominium Association, and the Condominium Budget and Condo Questionnaire will be 
                        required and reviewed.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Eligibility Requirements */}
            <section>
              <h2 className="text-3xl font-bold font-heading text-foreground mb-6 flex items-center gap-3">
                <CheckCircle2 className="h-8 w-8 text-primary" />
                Eligibility Requirements
              </h2>
              <Card>
                <CardHeader>
                  <CardTitle>Income Limits by Household Size</CardTitle>
                  <CardDescription>
                    Annual household income may not exceed 140% of the area median income (AMI)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Household Size</TableHead>
                        <TableHead className="text-right">Maximum Annual Income</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {incomeLimits.map((limit, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{limit.householdSize}</TableCell>
                          <TableCell className="text-right font-semibold text-primary">{limit.income}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <div className="mt-6 space-y-3">
                    <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                      <Home className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-semibold">Primary Residence Required</p>
                        <p className="text-sm text-muted-foreground">
                          The homeowner must reside in the unit and it must be their primary residence and homestead.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                      <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-semibold">Investment Owners Not Eligible</p>
                        <p className="text-sm text-muted-foreground">
                          Investment property owners are not eligible for program assistance.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Program Details */}
            <section>
              <h2 className="text-3xl font-bold font-heading text-foreground mb-6 flex items-center gap-3">
                <FileText className="h-8 w-8 text-primary" />
                Program Details & Loan Terms
              </h2>
              <Card>
                <CardHeader>
                  <CardTitle>Loan Terms and Repayment</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <DollarSign className="h-5 w-5 text-green-600" />
                          Low-Income Families
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          Monthly payment: <span className="font-semibold text-foreground">$50.00</span> with the remaining balance due at maturity date.
                        </p>
                      </div>
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Percent className="h-5 w-5 text-purple-600" />
                          Moderate Income Families
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          Monthly payment calculated at <span className="font-semibold text-foreground">0.00% interest rate</span> for 40 years.
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2 pt-4 border-t">
                      <h4 className="font-semibold mb-3">Important Conditions:</h4>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                          <span>Loan amount: Up to $50,000.00 with a repayment term of 40 years</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                          <span>Any cash assets exceeding $50,000.00 must be used for down payment up to 10% of the loan amount</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                          <span>If the owner sells the property, cash out refinances, or ceases to use the home as primary residence, the balance becomes due and payable</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                          <span>One-time assessment per unit owner</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                          <span>A description of the work to be done (Scope of Work) will be required to determine loan assistance</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                          <span>Semi-annual reports from the Condominium Association will be required</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Application Process */}
            <section>
              <h2 className="text-3xl font-bold font-heading text-foreground mb-6 flex items-center gap-3">
                <FileText className="h-8 w-8 text-primary" />
                How to Apply
              </h2>
              <Card>
                <CardHeader>
                  <CardTitle>Application Process</CardTitle>
                  <CardDescription>
                    Follow these steps to complete your application
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg">
                        1
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">Start Your Application</h4>
                        <p className="text-sm text-muted-foreground">
                          Click the "Start Application" button above to begin the online application wizard. 
                          You can save your progress and return anytime.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg">
                        2
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">Gather Required Documents</h4>
                        <p className="text-sm text-muted-foreground">
                          Review the document checklist below and gather all required documentation. 
                          Make sure all documents are current and legible.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg">
                        3
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">Submit Your Application</h4>
                        <p className="text-sm text-muted-foreground">
                          Complete the Condominium Special Assessment Application and return it by mail or in person. 
                          <strong className="text-foreground"> Email applications will not be accepted.</strong>
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg">
                        4
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">Application Review</h4>
                        <p className="text-sm text-muted-foreground">
                          Our team will review your application and contact you if additional information is needed. 
                          Please allow time for processing.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Required Documents */}
            <section>
              <h2 className="text-3xl font-bold font-heading text-foreground mb-6 flex items-center gap-3">
                <FileText className="h-8 w-8 text-primary" />
                Required Documents
              </h2>
              <Card>
                <CardHeader>
                  <CardTitle>Document Checklist</CardTitle>
                  <CardDescription>
                    Organize your documents by category to ensure a complete application
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    {documentCategories.map((category, index) => (
                      <AccordionItem key={index} value={`category-${index}`}>
                        <AccordionTrigger className="font-semibold">
                          {category.category}
                        </AccordionTrigger>
                        <AccordionContent>
                          <ul className="space-y-2 pl-4">
                            {category.items.map((item, itemIndex) => (
                              <li key={itemIndex} className="flex items-start gap-2 text-sm">
                                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                                <span className="text-muted-foreground">{item}</span>
                              </li>
                            ))}
                          </ul>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </section>
          </div>

          {/* Sidebar - Contact Information */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-primary/10 border-primary/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-6 w-6 text-primary" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="font-semibold mb-1">Housing and Community Development</p>
                    <p className="text-sm text-muted-foreground">Nathan Kogon, Director</p>
                  </div>
                  <div className="space-y-3 pt-2 border-t">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <p>Overtown Transit Village North</p>
                        <p>701 NW 1st Court, 16th Floor</p>
                        <p>Miami, FL 33136</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="font-semibold">Main Office</p>
                        <a href="tel:786-469-4100" className="text-primary hover:underline">
                          786-469-4100
                        </a>
                        <p className="font-semibold mt-2">Program Contact</p>
                        <p className="text-muted-foreground">Shawn Topps</p>
                        <a href="tel:786-469-2209" className="text-primary hover:underline">
                          786-469-2209
                        </a>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mail className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <a href="mailto:hcd@miamidade.gov" className="text-primary hover:underline break-all">
                          hcd@miamidade.gov
                        </a>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Clock className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="text-muted-foreground">Mon-Fri: 8:00 AM - 5:00 PM</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Discard Application Dialog */}
      <AlertDialog open={showDiscardDialog} onOpenChange={setShowDiscardDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard Application in Progress?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to discard your current application and start a new one? 
              All your saved progress will be permanently deleted. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                clearApplicationData();
                setHasApplication(false);
                setShowDiscardDialog(false);
                // Generate new confirmation number for new application
                const confirmationNumber = generateConfirmationNumber();
                saveConfirmationNumber(confirmationNumber);
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setShowEligibility(true);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Discard & Start New
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default CondoSpecialAssessment;
