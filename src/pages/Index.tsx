import { Link } from "react-router-dom";
import { Home as HomeIcon, Building, Users, DollarSign, Newspaper } from "lucide-react";
import Layout from "@/components/layout/Layout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import ServiceCard from "@/components/home/ServiceCard";
import SectionBlock from "@/components/home/SectionBlock";
import NewsCard from "@/components/home/NewsCard";
import SidebarContent from "@/components/home/SidebarContent";

import homesRow from "@/assets/homes-row.jpg";
import housingKeys from "@/assets/housing-keys.jpg";
import payRent from "@/assets/pay-rent.jpg";
import reportFraud from "@/assets/report-fraud.jpg";
import development from "@/assets/development.jpg";
import communityMeeting from "@/assets/community-meeting.jpg";

const Index = () => {
  const serviceCards = [
    {
      image: development,
      title: "Condo Special Assessment Program",
      description: "Loans up to $50,000 for qualifying condominium owners facing special assessments. Temporarily paused for improvements.",
      href: "/condo-program",
      highlight: true,
    },
    {
      image: homesRow,
      title: "Affordable Housing Resources",
      description: "Search affordable housing developments funded by the County. Find workforce housing listings, leasing opportunities, and connect with property managers for available units.",
      href: "/affordable-housing-resources",
    },
    {
      image: housingKeys,
      title: "Housing and Section 8",
      description: "There is a single online application available only during an open registration period.",
      href: "/section-8",
    },
    {
      image: payRent,
      title: "Public Housing Rent",
      description: "Pay your rent online. It is safe, quick and convenient.",
      href: "/public-housing/pay-rent",
      ctaText: "Pay your Rent",
    },
    {
      image: reportFraud,
      title: "Housing Program Fraud",
      description: "Report fraud online, in person or by phone. Reports are confidential and you may choose to remain anonymous.",
      href: "/more/fraud",
    },
  ];

  const publicHousingItems = [
    { title: "Apply for Public Housing", href: "/public-housing/apply" },
    { title: "Eligibility Requirements", href: "/public-housing/eligibility" },
    { title: "Housing Locations", href: "/public-housing/locations" },
    { title: "Resident Services", href: "/public-housing/services" },
    { title: "Maintenance Requests", href: "/public-housing/maintenance" },
  ];

  const section8Items = [
    { title: "Housing Choice Voucher Program", href: "/section-8/voucher" },
    { title: "Application Status", href: "/section-8/status" },
    { title: "Landlord Resources", href: "/section-8/landlords" },
    { title: "Portability", href: "/section-8/portability" },
    { title: "Inspections", href: "/section-8/inspections" },
  ];

  const fundingItems = [
    { title: "Community Development Block Grant", href: "/development/cdbg" },
    { title: "HOME Investment Partnerships", href: "/development/home" },
    { title: "Emergency Solutions Grant", href: "/development/esg" },
    { title: "SHIP Program", href: "/development/ship" },
  ];

  const developmentItems = [
    { title: "Affordable Housing Development", href: "/development/affordable" },
    { title: "Request for Proposals", href: "/development/rfp" },
    { title: "Developer Resources", href: "/development/resources" },
    { title: "Current Projects", href: "/development/projects" },
  ];

  const newsItems = [
    {
      image: communityMeeting,
      title: "Miami-Dade County Announces New Affordable Housing Initiative",
      date: "January 15, 2024",
      excerpt: "Miami-Dade County announces a new initiative to expand affordable housing options for residents across the county.",
      href: "/news/affordable-housing-initiative",
    },
    {
      image: development,
      title: "Section 8 Waiting List Opens Next Month",
      date: "January 10, 2024",
      excerpt: "The Housing Choice Voucher Program waiting list will open for new applications starting February 1, 2024.",
      href: "/news/section-8-waiting-list",
    },
  ];

  return (
    <Layout>
      {/* Breadcrumb */}
      <Breadcrumb 
        items={[
          { label: "Government", href: "/government" },
          { label: "Departments", href: "/departments" },
          { label: "Public Housing & Community Development" },
        ]} 
      />

      {/* Services and News Combined - More Visible Layout */}
      <section className="pt-4 pb-16 bg-gradient-to-b from-muted/50 via-background to-muted/30">
        <div className="gov-container">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Service Cards - Takes 2 columns */}
            <div className="lg:col-span-2">
              <h2 className="text-xl font-bold font-heading text-foreground mb-6 animate-in fade-in slide-in-from-left-4">
                Our Services
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {serviceCards.map((card, index) => (
                  <div 
                    key={index}
                    className="animate-in fade-in slide-in-from-bottom-4 h-[304px]"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <ServiceCard {...card} />
                  </div>
                ))}
              </div>
            </div>

            {/* News & Events - More Prominent, Right Side */}
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shadow-md">
                    <Newspaper size={20} className="text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold font-heading text-foreground">
                      News & Events
                    </h2>
                    <p className="text-muted-foreground text-xs">Latest updates</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {newsItems.map((item, index) => (
                    <div 
                      key={index}
                      className="animate-in fade-in slide-in-from-bottom-4 h-[300px]"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <NewsCard {...item} />
                    </div>
                  ))}
                  <Link 
                    to="/news" 
                    className="block text-center text-primary font-semibold hover:underline text-sm mt-4 py-2 rounded-lg hover:bg-primary/5 transition-colors"
                  >
                    View all news →
                  </Link>
                </div>
              </div>
            </div>

            {/* Sidebar Content - Takes 1 column */}
            <div className="lg:col-span-1">
              <SidebarContent />
            </div>
          </div>
        </div>
      </section>

    </Layout>
  );
};

export default Index;
