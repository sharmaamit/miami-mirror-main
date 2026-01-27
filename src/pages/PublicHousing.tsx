import Layout from "@/components/layout/Layout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { Link } from "react-router-dom";
import { Home, FileText, MapPin, Wrench, Users, CheckCircle } from "lucide-react";
import homesRow from "@/assets/homes-row.jpg";

const PublicHousing = () => {
  const services = [
    {
      icon: FileText,
      title: "Apply for Public Housing",
      description: "Submit your application for public housing assistance.",
      href: "/public-housing/apply",
    },
    {
      icon: CheckCircle,
      title: "Eligibility Requirements",
      description: "Learn about income limits and eligibility criteria.",
      href: "/public-housing/eligibility",
    },
    {
      icon: MapPin,
      title: "Housing Locations",
      description: "Find public housing developments across Miami-Dade County.",
      href: "/public-housing/locations",
    },
    {
      icon: Users,
      title: "Resident Services",
      description: "Access programs and services available to residents.",
      href: "/public-housing/services",
    },
    {
      icon: Wrench,
      title: "Maintenance Requests",
      description: "Submit and track maintenance requests for your unit.",
      href: "/public-housing/maintenance",
    },
    {
      icon: Home,
      title: "Pay Rent Online",
      description: "Make your rent payment quickly and securely online.",
      href: "/public-housing/pay-rent",
    },
  ];

  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: "Housing & Community Development", href: "/" },
          { label: "Public Housing" },
        ]}
      />

      {/* Hero Section */}
      <section className="relative bg-secondary text-secondary-foreground py-16">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${homesRow})` }}
        />
        <div className="gov-container relative z-10">
          <h1 className="text-4xl font-bold font-heading mb-4">Public Housing</h1>
          <p className="text-xl max-w-2xl">
            Miami-Dade Public Housing provides affordable housing options for eligible low-income families, 
            seniors, and individuals with disabilities throughout the county.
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

      {/* Information Section */}
      <section className="py-12 bg-muted">
        <div className="gov-container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h2 className="gov-section-title">About Public Housing</h2>
              <div className="prose prose-sm text-muted-foreground">
                <p className="mb-4">
                  The Public Housing program provides decent, safe, and sanitary housing to eligible 
                  low-income families, the elderly, and persons with disabilities. Public housing 
                  comes in all sizes and types, from scattered single-family houses to high-rise 
                  apartments for elderly families.
                </p>
                <p className="mb-4">
                  Miami-Dade County manages over 9,000 public housing units across multiple 
                  developments throughout the county. Rent is based on your income, typically 
                  30% of your adjusted gross income.
                </p>
                <p>
                  Applications are accepted during open registration periods. Check back regularly 
                  or sign up for notifications to be informed when the waiting list opens.
                </p>
              </div>
            </div>
            <div className="bg-card p-6 rounded shadow">
              <h3 className="font-heading font-bold text-xl mb-4 border-b border-border pb-2">
                Contact Information
              </h3>
              <div className="space-y-4 text-sm">
                <div>
                  <strong className="block mb-1">Main Office</strong>
                  <p className="text-muted-foreground">
                    701 NW 1st Court, 14th Floor<br />
                    Miami, FL 33136
                  </p>
                </div>
                <div>
                  <strong className="block mb-1">Phone</strong>
                  <p className="text-muted-foreground">786-469-2100</p>
                </div>
                <div>
                  <strong className="block mb-1">Hours of Operation</strong>
                  <p className="text-muted-foreground">
                    Monday - Friday: 8:00 AM - 5:00 PM<br />
                    Closed on County holidays
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default PublicHousing;
