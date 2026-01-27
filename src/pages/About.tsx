import Layout from "@/components/layout/Layout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { Link } from "react-router-dom";
import { Users, Target, Phone, Mail, MapPin, Clock } from "lucide-react";
import communityMeeting from "@/assets/community-meeting.jpg";

const About = () => {
  const leadership = [
    { name: "Director Name", title: "Director", email: "director@miamidade.gov" },
    { name: "Deputy Director", title: "Deputy Director", email: "deputy@miamidade.gov" },
    { name: "Public Housing Division Chief", title: "Division Chief", email: "publichousing@miamidade.gov" },
    { name: "Section 8 Division Chief", title: "Division Chief", email: "section8@miamidade.gov" },
  ];

  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: "Housing & Community Development", href: "/" },
          { label: "About Us" },
        ]}
      />

      {/* Hero Section */}
      <section className="relative bg-secondary text-secondary-foreground py-16">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${communityMeeting})` }}
        />
        <div className="gov-container relative z-10">
          <h1 className="text-4xl font-bold font-heading mb-4">About Us</h1>
          <p className="text-xl max-w-2xl">
            Miami-Dade Public Housing and Community Development is committed to providing 
            safe, decent, and affordable housing opportunities for all county residents.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-12">
        <div className="gov-container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-card p-8 rounded shadow">
              <div className="flex items-center gap-3 mb-4">
                <Target size={32} className="text-primary" />
                <h2 className="font-heading font-bold text-2xl">Our Mission</h2>
              </div>
              <p className="text-muted-foreground">
                To provide quality affordable housing and related services that enable 
                residents to improve their quality of life and achieve self-sufficiency. 
                We are committed to serving our community with integrity, efficiency, 
                and compassion.
              </p>
            </div>
            <div className="bg-card p-8 rounded shadow">
              <div className="flex items-center gap-3 mb-4">
                <Users size={32} className="text-primary" />
                <h2 className="font-heading font-bold text-2xl">Our Vision</h2>
              </div>
              <p className="text-muted-foreground">
                To be a national leader in providing innovative housing solutions that 
                create sustainable, thriving communities where every resident has access 
                to safe, affordable housing and the opportunity to prosper.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What We Do */}
      <section className="py-12 bg-muted">
        <div className="gov-container">
          <h2 className="gov-section-title">What We Do</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-card p-6 rounded shadow">
              <h3 className="font-heading font-bold text-lg mb-3 text-primary">Public Housing</h3>
              <p className="text-muted-foreground text-sm">
                We manage over 9,000 public housing units across Miami-Dade County, 
                providing affordable rental housing for eligible families.
              </p>
            </div>
            <div className="bg-card p-6 rounded shadow">
              <h3 className="font-heading font-bold text-lg mb-3 text-primary">Section 8 Vouchers</h3>
              <p className="text-muted-foreground text-sm">
                We administer the Housing Choice Voucher Program, helping over 15,000 
                families afford housing in the private rental market.
              </p>
            </div>
            <div className="bg-card p-6 rounded shadow">
              <h3 className="font-heading font-bold text-lg mb-3 text-primary">Community Development</h3>
              <p className="text-muted-foreground text-sm">
                We fund affordable housing development and community improvement projects 
                throughout Miami-Dade County.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="py-12">
        <div className="gov-container">
          <h2 className="gov-section-title">Leadership</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {leadership.map((person, index) => (
              <div key={index} className="bg-card p-6 rounded shadow text-center">
                <div className="w-20 h-20 bg-muted rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Users size={32} className="text-muted-foreground" />
                </div>
                <h3 className="font-heading font-bold">{person.name}</h3>
                <p className="text-muted-foreground text-sm mb-2">{person.title}</p>
                <a href={`mailto:${person.email}`} className="text-primary text-sm hover:underline">
                  {person.email}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-12 bg-muted">
        <div className="gov-container">
          <h2 className="gov-section-title">Contact Us</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-card p-6 rounded shadow">
              <div className="flex items-center gap-3 mb-4">
                <MapPin size={24} className="text-primary" />
                <h3 className="font-heading font-bold">Address</h3>
              </div>
              <p className="text-muted-foreground">
                701 NW 1st Court, 14th Floor<br />
                Miami, FL 33136
              </p>
            </div>
            <div className="bg-card p-6 rounded shadow">
              <div className="flex items-center gap-3 mb-4">
                <Phone size={24} className="text-primary" />
                <h3 className="font-heading font-bold">Phone</h3>
              </div>
              <p className="text-muted-foreground">
                Main: 786-469-2100
              </p>
            </div>
            <div className="bg-card p-6 rounded shadow">
              <div className="flex items-center gap-3 mb-4">
                <Clock size={24} className="text-primary" />
                <h3 className="font-heading font-bold">Hours</h3>
              </div>
              <p className="text-muted-foreground">
                Monday - Friday<br />
                8:00 AM - 5:00 PM
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;
