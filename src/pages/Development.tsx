import Layout from "@/components/layout/Layout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { Link } from "react-router-dom";
import { Building, DollarSign, FileText, Briefcase, Map, Users } from "lucide-react";
import development from "@/assets/development.jpg";

const Development = () => {
  const sections = [
    {
      icon: Building,
      title: "Affordable Housing Development",
      description: "Partner with us to develop affordable housing in Miami-Dade County.",
      href: "/development/affordable",
    },
    {
      icon: DollarSign,
      title: "Funding Opportunities",
      description: "Learn about available funding sources for housing development projects.",
      href: "/development/funding",
    },
    {
      icon: FileText,
      title: "Request for Proposals",
      description: "View current RFPs and RFQs for housing development projects.",
      href: "/development/rfp",
    },
    {
      icon: Briefcase,
      title: "Developer Resources",
      description: "Access guidelines, applications, and resources for developers.",
      href: "/development/resources",
    },
    {
      icon: Map,
      title: "Current Projects",
      description: "Explore ongoing and completed housing development projects.",
      href: "/development/projects",
    },
    {
      icon: Users,
      title: "Community Development",
      description: "Programs supporting neighborhood revitalization and community development.",
      href: "/development/community",
    },
  ];

  const fundingSources = [
    { name: "Community Development Block Grant (CDBG)", href: "/development/cdbg" },
    { name: "HOME Investment Partnerships Program", href: "/development/home" },
    { name: "Emergency Solutions Grant (ESG)", href: "/development/esg" },
    { name: "State Housing Initiatives Partnership (SHIP)", href: "/development/ship" },
    { name: "Surtax Program", href: "/development/surtax" },
    { name: "Low-Income Housing Tax Credit (LIHTC)", href: "/development/lihtc" },
  ];

  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: "Housing & Community Development", href: "/" },
          { label: "Development" },
        ]}
      />

      {/* Hero Section */}
      <section className="relative bg-secondary text-secondary-foreground py-16">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${development})` }}
        />
        <div className="gov-container relative z-10">
          <h1 className="text-4xl font-bold font-heading mb-4">Development</h1>
          <p className="text-xl max-w-2xl">
            Miami-Dade County partners with developers to create affordable housing 
            opportunities and revitalize communities throughout the region.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-12">
        <div className="gov-container">
          <h2 className="gov-section-title">Developer Resources</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sections.map((section, index) => (
              <Link
                key={index}
                to={section.href}
                className="gov-card p-6 group hover:border-primary"
              >
                <section.icon size={40} className="text-primary mb-4" />
                <h3 className="font-heading font-bold text-lg mb-2 group-hover:text-primary transition-colors">
                  {section.title}
                </h3>
                <p className="text-muted-foreground text-sm">{section.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Funding Sources */}
      <section className="py-12 bg-muted">
        <div className="gov-container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h2 className="gov-section-title">Funding Sources</h2>
              <p className="text-muted-foreground mb-6">
                Miami-Dade County administers various federal, state, and local funding 
                programs to support affordable housing development and community revitalization.
              </p>
              <ul className="space-y-3">
                {fundingSources.map((source, index) => (
                  <li key={index}>
                    <Link 
                      to={source.href}
                      className="flex items-center gap-2 text-primary hover:underline"
                    >
                      <span className="text-accent">→</span>
                      {source.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-card p-6 rounded shadow">
              <h3 className="font-heading font-bold text-xl mb-4 border-b border-border pb-2">
                Development Contact
              </h3>
              <p className="text-muted-foreground mb-4">
                For questions about development opportunities or funding applications, 
                please contact our Development Division.
              </p>
              <div className="space-y-2 text-sm">
                <p><strong>Phone:</strong> 786-469-2100</p>
                <p><strong>Email:</strong> development@miamidade.gov</p>
              </div>
              <Link 
                to="/about/contact" 
                className="inline-block mt-4 gov-button-primary"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Development;
