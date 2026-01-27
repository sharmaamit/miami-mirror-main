import Layout from "@/components/layout/Layout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import NewsCard from "@/components/home/NewsCard";
import { Calendar, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import communityMeeting from "@/assets/community-meeting.jpg";
import development from "@/assets/development.jpg";
import homesRow from "@/assets/homes-row.jpg";
import housingKeys from "@/assets/housing-keys.jpg";

const News = () => {
  const newsItems = [
    {
      image: communityMeeting,
      title: "Miami-Dade County Announces New Affordable Housing Initiative",
      date: "January 15, 2024",
      excerpt: "Miami-Dade County announces a new initiative to expand affordable housing options for residents across the county, with $50 million in new funding.",
      href: "/news/affordable-housing-initiative",
    },
    {
      image: development,
      title: "Section 8 Waiting List Opens Next Month",
      date: "January 10, 2024",
      excerpt: "The Housing Choice Voucher Program waiting list will open for new applications starting February 1, 2024. Eligible applicants are encouraged to apply.",
      href: "/news/section-8-waiting-list",
    },
    {
      image: homesRow,
      title: "New Public Housing Development Breaks Ground in Homestead",
      date: "December 20, 2023",
      excerpt: "County officials break ground on a new 150-unit affordable housing development in Homestead, expected to be completed by 2025.",
      href: "/news/homestead-development",
    },
    {
      image: housingKeys,
      title: "Homeownership Workshop Series Begins This Spring",
      date: "December 15, 2023",
      excerpt: "Free homebuyer education workshops will be offered throughout Miami-Dade County starting in March 2024.",
      href: "/news/homeownership-workshops",
    },
  ];

  const events = [
    {
      date: "Feb 15, 2024",
      title: "Homebuyer Education Workshop",
      location: "Miami-Dade Housing Office",
      time: "10:00 AM - 2:00 PM",
    },
    {
      date: "Feb 22, 2024",
      title: "Section 8 Landlord Information Session",
      location: "Virtual Event",
      time: "2:00 PM - 4:00 PM",
    },
    {
      date: "Mar 1, 2024",
      title: "Community Development Block Grant Public Hearing",
      location: "County Commission Chambers",
      time: "9:00 AM",
    },
    {
      date: "Mar 10, 2024",
      title: "Financial Literacy Workshop",
      location: "Liberty City Community Center",
      time: "6:00 PM - 8:00 PM",
    },
  ];

  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: "Housing & Community Development", href: "/" },
          { label: "News & Events" },
        ]}
      />

      {/* Header */}
      <section className="bg-secondary text-secondary-foreground py-12">
        <div className="gov-container">
          <h1 className="text-4xl font-bold font-heading mb-4">News & Events</h1>
          <p className="text-xl max-w-2xl">
            Stay informed about the latest news, announcements, and upcoming events 
            from Miami-Dade Housing and Community Development.
          </p>
        </div>
      </section>

      {/* News and Events Grid */}
      <section className="py-12">
        <div className="gov-container">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* News Column */}
            <div className="lg:col-span-2">
              <h2 className="gov-section-title">Latest News</h2>
              <div className="space-y-6">
                {newsItems.map((item, index) => (
                  <NewsCard key={index} {...item} />
                ))}
              </div>
              <Link 
                to="/news/archive" 
                className="inline-flex items-center gap-2 mt-6 text-primary font-semibold hover:underline"
              >
                View all news
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Events Sidebar */}
            <div>
              <h2 className="gov-section-title">Upcoming Events</h2>
              <div className="space-y-4">
                {events.map((event, index) => (
                  <div key={index} className="bg-card p-4 rounded shadow border-l-4 border-primary">
                    <div className="flex items-center gap-2 text-primary text-sm font-semibold mb-2">
                      <Calendar size={14} />
                      {event.date}
                    </div>
                    <h3 className="font-heading font-bold text-foreground mb-1">
                      {event.title}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      {event.location}<br />
                      {event.time}
                    </p>
                  </div>
                ))}
              </div>
              <Link 
                to="/news/events" 
                className="inline-flex items-center gap-2 mt-6 text-primary font-semibold hover:underline"
              >
                View all events
                <ArrowRight size={16} />
              </Link>

              {/* Subscribe Box */}
              <div className="mt-8 bg-primary text-primary-foreground p-6 rounded">
                <h3 className="font-heading font-bold text-lg mb-2">Stay Updated</h3>
                <p className="text-sm mb-4">
                  Subscribe to receive news and event notifications from Housing and Community Development.
                </p>
                <Link 
                  to="/subscribe" 
                  className="inline-block bg-accent text-accent-foreground px-4 py-2 rounded font-semibold text-sm hover:bg-accent/90"
                >
                  Subscribe
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default News;
