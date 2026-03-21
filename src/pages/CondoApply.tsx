import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import EligibilityChecker from "@/components/condo/EligibilityChecker";
import ApplicationWizard from "@/components/condo/ApplicationWizard";
import { hasApplicationInProgress } from "@/utils/confirmationNumber";

interface EligibilityData {
  householdSize: number;
  annualIncome: number;
  primaryResidence: string;
  homestead: string;
  investment: string;
}

/**
 * Condo loan application entry: eligibility screen, then multi-step wizard.
 * Route: /condo-program/apply
 */
const CondoApply = () => {
  const navigate = useNavigate();

  const [phase, setPhase] = useState<"eligibility" | "wizard">(() =>
    hasApplicationInProgress() ? "wizard" : "eligibility"
  );
  const [eligibilityData, setEligibilityData] = useState<EligibilityData | null>(null);

  const handleBackToProgram = () => navigate("/condo-program");

  const handleQualified = (data: EligibilityData) => {
    setEligibilityData(data);
    setPhase("wizard");
  };

  if (phase === "wizard") {
    return (
      <ApplicationWizard
        onBack={handleBackToProgram}
        eligibilityData={eligibilityData}
        standalone={false}
      />
    );
  }

  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Condo Special Assessment Program", href: "/condo-program" },
          { label: "Apply" },
        ]}
      />
      <EligibilityChecker onQualified={handleQualified} onBack={handleBackToProgram} />
    </Layout>
  );
};

export default CondoApply;
