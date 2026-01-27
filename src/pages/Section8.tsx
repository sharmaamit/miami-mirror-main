import Layout from "@/components/layout/Layout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { Link } from "react-router-dom";
import { FileText, Search, Users, ClipboardCheck, Home, Building } from "lucide-react";
import housingKeys from "@/assets/housing-keys.jpg";

const Section8 = () => {
  const services = [
    {
      icon: FileText,
      title: "Housing Choice Voucher Program",
      description: "Learn about the Section 8 voucher program and how it works.",
      href: "/section-8/voucher",
    },
    {
      icon: Search,
      title: "Application Status",
      description: "Check the status of your Section 8 application.",
      href: "/section-8/status",
    },
    {
      icon: Building,
      title: "Landlord Resources",
      description: "Information and resources for participating landlords.",
      href: "/section-8/landlords",
    },
    {
      icon: Users,
      title: "Portability",
      description: "Transfer your voucher to or from another housing authority.",
      href: "/section-8/portability",
    },
    {
      icon: ClipboardCheck,
      title: "Inspections",
      description: "Housing quality standards and inspection information.",
      href: "/section-8/inspections",
    },
    {
      icon: Home,
      title: "Find Housing",
      description: "Resources to help you find Section 8 approved housing.",
      href: "/section-8/find-housing",
    },
  ];

  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: "Housing & Community Development", href: "/" },
          { label: "Section 8" },
        ]}
      />

      {/* Hero Section */}
      <section className="relative bg-secondary text-secondary-foreground py-16">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${housingKeys})` }}
        />
        <div className="gov-container relative z-10">
          <h1 className="text-4xl font-bold font-heading mb-4">Section 8 / Housing Choice Voucher</h1>
          <p className="text-xl max-w-2xl">
            The Housing Choice Voucher Program helps very low-income families, the elderly, 
            and people with disabilities afford decent, safe housing in the private market.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-12">
        <div className="gov-container">
          <h2 className="gov-section-title">Services & Resources</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <Link
                key={index}
                to={service.href}
                className="gov-card p-6 group hover:border-primary"
              >
                <service.icon size={40} className="text-primary mb-4" />
                <h3 className="font-heading font-bold text-lg mb-2 group-hover:text-primary transition-colors">
                  {service.title}
                </h3>
                <p className="text-muted-foreground text-sm">{service.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-12 bg-muted">
        <div className="gov-container">
          <h2 className="gov-section-title">How the Program Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-card p-6 rounded shadow text-center">
              <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h3 className="font-heading font-bold text-lg mb-2">Apply</h3>
              <p className="text-muted-foreground text-sm">
                Submit your application during an open registration period and wait for your name to be selected from the waiting list.
              </p>
            </div>
            <div className="bg-card p-6 rounded shadow text-center">
              <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h3 className="font-heading font-bold text-lg mb-2">Get Your Voucher</h3>
              <p className="text-muted-foreground text-sm">
                Once selected, attend a briefing session and receive your voucher that can be used in the private rental market.
              </p>
            </div>
            <div className="bg-card p-6 rounded shadow text-center">
              <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h3 className="font-heading font-bold text-lg mb-2">Find Housing</h3>
              <p className="text-muted-foreground text-sm">
                Search for a suitable unit that meets program requirements. The housing authority pays a portion of your rent directly to the landlord.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Info */}
      <section className="py-12">
        <div className="gov-container">
          <div className="bg-primary text-primary-foreground p-8 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-heading font-bold text-2xl mb-4">Need Help?</h3>
                <p className="mb-4">
                  Our Section 8 team is here to assist you with questions about the program, 
                  your application, or your voucher.
                </p>
                <p className="font-semibold">Phone: 786-469-2100</p>
              </div>
              <div>
                <h3 className="font-heading font-bold text-xl mb-4">Office Hours</h3>
                <p>Monday - Friday: 8:00 AM - 5:00 PM</p>
                <p>Closed on County holidays</p>
                <Link 
                  to="/about/contact" 
                  className="inline-block mt-4 bg-accent text-accent-foreground px-6 py-2 rounded font-semibold hover:bg-accent/90"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Section8;
