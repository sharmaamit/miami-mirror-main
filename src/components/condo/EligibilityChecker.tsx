import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/condo/LanguageSelector";
import { CheckCircle2, XCircle, ArrowRight, ArrowLeft } from "lucide-react";

interface EligibilityData {
  householdSize: number;
  annualIncome: number;
  primaryResidence: string;
  homestead: string;
  investment: string;
}

interface EligibilityCheckerProps {
  onQualified: (data: EligibilityData) => void;
  onBack: () => void;
}

const incomeLimits = {
  1: 95620,
  2: 109200,
  3: 122920,
  4: 136500,
  5: 156100,
  6: 167720,
  7: 179200,
  8: 190820,
};

const EligibilityChecker = ({ onQualified, onBack }: EligibilityCheckerProps) => {
  const { t } = useLanguage();
  const [householdSize, setHouseholdSize] = useState<number | null>(null);
  const [annualIncome, setAnnualIncome] = useState<string>("");
  const [primaryResidence, setPrimaryResidence] = useState<string>("");
  const [homestead, setHomestead] = useState<string>("");
  const [investment, setInvestment] = useState<string>("");
  const [isQualified, setIsQualified] = useState<boolean | null>(null);

  const checkEligibility = () => {
    const income = parseFloat(annualIncome.replace(/[^0-9.]/g, ""));
    const limit = householdSize ? incomeLimits[householdSize as keyof typeof incomeLimits] : Infinity;
    
    const qualified = 
      householdSize !== null &&
      income <= limit &&
      primaryResidence === "yes" &&
      homestead === "yes" &&
      investment === "no";

    setIsQualified(qualified);
  };

  const canSubmit = () => {
    return householdSize !== null &&
           annualIncome !== "" &&
           primaryResidence !== "" &&
           homestead !== "" &&
           investment !== "";
  };

  if (isQualified !== null) {
    return (
      <div className="gov-container py-12 max-w-3xl mx-auto">
        <div className="flex justify-end mb-4">
          <LanguageSelector />
        </div>
        <Card className={isQualified ? "border-green-500" : "border-orange-500"}>
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              {isQualified ? (
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              ) : (
                <XCircle className="h-8 w-8 text-orange-600" />
              )}
              <CardTitle className="text-2xl">
                {isQualified ? t("eligibility.qualified") : t("eligibility.notQualified")}
              </CardTitle>
            </div>
            <CardDescription className="text-base">
              {isQualified ? t("eligibility.qualified.message") : t("eligibility.notQualified.message")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mt-6">
              <Button variant="outline" onClick={() => setIsQualified(null)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t("eligibility.back")}
              </Button>
              {isQualified ? (
                <Button onClick={() => {
                  const income = parseFloat(annualIncome.replace(/[^0-9.]/g, ""));
                  onQualified({
                    householdSize: householdSize!,
                    annualIncome: income,
                    primaryResidence,
                    homestead,
                    investment
                  });
                }} className="flex-1">
                  {t("eligibility.startApplication")}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button variant="outline" onClick={onBack} className="flex-1">
                  {t("eligibility.contactUs")}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="gov-container py-12 max-w-3xl mx-auto">
      <div className="flex justify-end mb-4">
        <LanguageSelector />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl">{t("eligibility.title")}</CardTitle>
          <CardDescription className="text-lg">
            {t("eligibility.subtitle")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Household Size */}
          <div className="space-y-2">
            <Label className="text-base font-semibold">{t("eligibility.householdSize")}</Label>
            <Select
              value={householdSize?.toString() || ""}
              onValueChange={(value) => setHouseholdSize(parseInt(value))}
            >
              <SelectTrigger>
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

          {/* Annual Income */}
          <div className="space-y-2">
            <Label className="text-base font-semibold">{t("eligibility.annualIncome")}</Label>
            <Input
              type="text"
              placeholder="$0.00"
              value={annualIncome}
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9.]/g, "");
                setAnnualIncome(value ? `$${parseFloat(value).toLocaleString()}` : "");
              }}
            />
            {householdSize && (
              <p className="text-sm text-muted-foreground">
                Maximum income for {householdSize} {householdSize === 1 ? "person" : "person"} household: ${incomeLimits[householdSize as keyof typeof incomeLimits]?.toLocaleString()}
              </p>
            )}
          </div>

          {/* Primary Residence */}
          <div className="space-y-2">
            <Label className="text-base font-semibold">{t("eligibility.primaryResidence")}</Label>
            <RadioGroup value={primaryResidence} onValueChange={setPrimaryResidence}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes" id="primary-yes" />
                <Label htmlFor="primary-yes" className="font-normal cursor-pointer">Yes</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="primary-no" />
                <Label htmlFor="primary-no" className="font-normal cursor-pointer">No</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Homestead */}
          <div className="space-y-2">
            <Label className="text-base font-semibold">{t("eligibility.homestead")}</Label>
            <RadioGroup value={homestead} onValueChange={setHomestead}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes" id="homestead-yes" />
                <Label htmlFor="homestead-yes" className="font-normal cursor-pointer">Yes</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="homestead-no" />
                <Label htmlFor="homestead-no" className="font-normal cursor-pointer">No</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Investment Property */}
          <div className="space-y-2">
            <Label className="text-base font-semibold">{t("eligibility.investment")}</Label>
            <RadioGroup value={investment} onValueChange={setInvestment}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="investment-no" />
                <Label htmlFor="investment-no" className="font-normal cursor-pointer">No</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="yes" id="investment-yes" />
                <Label htmlFor="investment-yes" className="font-normal cursor-pointer">Yes</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Navigation */}
          <div className="flex justify-between pt-6 border-t">
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("eligibility.back")}
            </Button>
            <Button onClick={checkEligibility} disabled={!canSubmit()}>
              {t("eligibility.continue")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EligibilityChecker;
