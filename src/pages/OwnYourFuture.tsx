import Layout from "@/components/layout/Layout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { Link } from "react-router-dom";
import { Home, DollarSign, GraduationCap, FileText, Users, Building } from "lucide-react";
import homesRow from "@/assets/homes-row.jpg";

const OwnYourFuture = () => {
  const programs = [
    {
      icon: Home,
      title: "Homebuyer Programs",
      description: "Various programs to help first-time homebuyers achieve their dream of homeownership.",
      href: "/own-your-future/homebuyer",
    },
    {
      icon: DollarSign,
      title: "Down Payment Assistance",
      description: "Financial assistance programs to help with down payments and closing costs.",
      href: "/own-your-future/assistance",
    },
    {
      icon: GraduationCap,
      title: "Financial Counseling",
      description: "Free housing counseling and financial literacy education.",
      href: "/own-your-future/counseling",
    },
    {
      icon: FileText,
      title: "Mortgage Assistance",
      description: "Programs to help homeowners avoid foreclosure and stay in their homes.",
      href: "/own-your-future/mortgage",
    },
    {
      icon: Users,
      title: "Partner Organizations",
      description: "Connect with HUD-approved housing counseling agencies.",
      href: "/own-your-future/partners",
    },
    {
      icon: Building,
      title: "Affordable Homeownership",
      description: "Learn about affordable homeownership opportunities in Miami-Dade.",
      href: "/own-your-future/affordable",
    },
  ];

  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: "Housing & Community Development", href: "/" },
          { label: "Own Your Future" },
        ]}
      />

      {/* Hero Section */}
      <section className="relative bg-secondary text-secondary-foreground py-16">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${homesRow})` }}
        />
        <div className="gov-container relative z-10">
          <h1 className="text-4xl font-bold font-heading mb-4">Own Your Future</h1>
          <p className="text-xl max-w-2xl">
            Miami-Dade County offers various programs and resources to help residents 
            achieve the dream of homeownership through financial assistance and education.
          </p>
        </div>
      </section>

      {/* Programs Grid */}
      <section className="py-12">
        <div className="gov-container">
          <h2 className="gov-section-title">Homeownership Programs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programs.map((program, index) => (
              <Link
                key={index}
                to={program.href}
                className="gov-card p-6 group hover:border-primary"
              >
                <program.icon size={40} className="text-primary mb-4" />
                <h3 className="font-heading font-bold text-lg mb-2 group-hover:text-primary transition-colors">
                  {program.title}
                </h3>
                <p className="text-muted-foreground text-sm">{program.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Steps to Homeownership */}
      <section className="py-12 bg-muted">
        <div className="gov-container">
          <h2 className="gov-section-title">Your Path to Homeownership</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { step: "1", title: "Get Educated", desc: "Attend a homebuyer education workshop" },
              { step: "2", title: "Get Pre-Approved", desc: "Work with a lender to determine your budget" },
              { step: "3", title: "Apply for Assistance", desc: "Apply for down payment assistance programs" },
              { step: "4", title: "Find Your Home", desc: "Work with a realtor to find your dream home" },
            ].map((item, index) => (
              <div key={index} className="bg-card p-6 rounded shadow text-center">
                <div className="w-12 h-12 bg-accent text-accent-foreground rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  {item.step}
                </div>
                <h3 className="font-heading font-bold mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12">
        <div className="gov-container">
          <div className="bg-primary text-primary-foreground p-8 rounded-lg text-center">
            <h2 className="font-heading font-bold text-3xl mb-4">Ready to Get Started?</h2>
            <p className="text-lg mb-6 max-w-2xl mx-auto">
              Take the first step toward homeownership by attending one of our free 
              homebuyer education workshops.
            </p>
            <Link 
              to="/own-your-future/counseling" 
              className="inline-block bg-accent text-accent-foreground px-8 py-3 rounded font-semibold text-lg hover:bg-accent/90"
            >
              Register for a Workshop
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default OwnYourFuture;
