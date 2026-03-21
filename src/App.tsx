import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Index from "./pages/Index";
import PublicHousing from "./pages/PublicHousing";
import Section8 from "./pages/Section8";
import OwnYourFuture from "./pages/OwnYourFuture";
import Development from "./pages/Development";
import News from "./pages/News";
import About from "./pages/About";
import CondoSpecialAssessment from "./pages/CondoSpecialAssessment";
import CondoApply from "./pages/CondoApply";
import AffordableHousingResources from "./pages/AffordableHousingResources";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/public-housing/*" element={<PublicHousing />} />
            <Route path="/section-8/*" element={<Section8 />} />
            <Route path="/own-your-future/*" element={<OwnYourFuture />} />
            <Route path="/development/*" element={<Development />} />
            <Route path="/news/*" element={<News />} />
            <Route path="/about/*" element={<About />} />
            <Route path="/condo-program/apply" element={<CondoApply />} />
            <Route path="/condo-program" element={<CondoSpecialAssessment />} />
            <Route path="/affordable-housing-resources" element={<AffordableHousingResources />} />
            {/* Catch-all for other pages */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
