import Layout from "@/components/layout/Layout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Home, Search, Building } from "lucide-react";
import homesRow from "@/assets/homes-row.jpg";

const AffordableHousingResources = () => {
  const leasingOpportunities = [
    {
      name: "Northside Transit Village III",
      address: "3180 NW 79 Street, Miami, FL 33147",
      details: "Studios from 394-547 sq. ft. Amenities include a business center, fitness center and Energy Star appliances. Income-restricted Community. Section 8 Vouchers Accepted. Now offering one month free!",
      phone: "844-628-8167",
    },
    {
      name: "Nascent Villas",
      address: "13800 SW 264 Street, Naranja, FL 33032",
      details: "A workforce housing development consisting of a 12-unit multifamily building, comprising six one-bedroom units and six two-bedroom units. Currently leasing.",
      phone: "1-844-764-5263",
    },
    {
      name: "Alto Tower",
      address: "2267 NW 36 Street, Miami",
      details: "New affordable housing development comprising 84 units: 10 studio units, 51 one-bedrooms, and 20 two-bedrooms. Rents for efficiency will be between $360 - $1,115, for one-bedrooms $378 - $1,187 and for the two-bedrooms will be $451 - $1,421.",
      phone: "(305) 707-6414",
    },
    {
      name: "Ludlam Trail Residences",
      address: "7440 SW 50 Terrace, Miami, FL 33155",
      details: "An affordable housing development comprising 64 apartments of 1 or 2 bedrooms for Seniors (55 years and older).",
      phone: "305-374-1515",
    },
    {
      name: "Stadium Towers Apartments",
      address: "2320 NW 8th Avenue, Miami, FL 33127",
      details: "149 affordable rental units for families. The units are one, two, and three-bedrooms. Estimated construction completion in December 2024.",
    },
    {
      name: "Meridian Point At Goulds Station",
      address: "11850 SW 216th Street & 21725 SW 119th Avenue, Miami, FL 33170",
      details: "45 Income-Restricted Units. Minimum incomes apply. Minimum income does not apply to households with housing assistance (Section 8, MRVP, VASH) or to the units in this development that include a project-based voucher. Applications are available on Monday, August 5. (The waiting list will remain open)",
      phone: "754-243-2527",
      email: "info@meridianpoint.com",
    },
    {
      name: "Tropical Pointe",
      address: "25155 SW 136 Avenue, Homestead, FL 33032",
      details: "A 215-unit apartment complex with units ranging from one-bedroom to four-bedroom apartments. Amenities include a fitness center, Energy Star appliances, clubhouse/meeting space, playground, cyber lounge and a package room.",
      phone: "786-661-3286",
    },
    {
      name: "Residences at Sawyer's Walk",
      address: "Overtown district of Miami",
      details: "An affordable, senior apartment building made up of studio, one bedroom and two bedroom units. The building has convenient ground floor retail and wonderful amenities for residents including a large pool deck and outdoor seating. A lottery will be held on Aug. 15, to determine the order that the applications will be reviewed.",
    },
    {
      name: "Residences at SoMi Parc",
      address: "5961 SW 68 Street, Miami, 33143",
      details: "172 total units. Eighty new workforce units are available to the residents making 60 percent to 80 percent of the area median income (AMI). Units available are studios, one-bedroom, two-bedroom and three-bedrooms.",
      website: "www.somiparc.com",
    },
    {
      name: "Windmill Farms Apartments",
      address: "25901 S. Dixie Highway, Homestead, FL 33032",
      details: "Three stories in a garden-style layout, featuring a total of 274 rental apartments. Units ranging from one-bedroom to three-bedrooms, specifically designed for low-income families. Among the rental units, 14 apartments are tailored for individuals with mobility disabilities, while six units cater to those with hearing or visual impairments.",
    },
    {
      name: "Tucker Tower",
      address: "9910 Hibiscus Street, Miami, Florida 33157",
      details: "A new affordable housing community for seniors aged 62 and older in the Perrine neighborhood. 1 bedroom/1 bath and 2 bedroom/2 bath apartments available.",
      phone: "786-954-1100",
      email: "info@tuckertower.com",
    },
    {
      name: "Gallery at River Parc",
      address: "1355 N.W. 7th Street, Miami, FL 33125",
      details: "Studio, one- and two-bedrooms apartments available. Affordable or workforce brand-new units available.",
      phone: "786-755-3483",
      website: "www.galleryriverparc.com",
    },
  ];

  const otherResources = [
    {
      title: "HUD Resource Locator",
      description: "HUD Resource Locator offers real-time HUD housing information at the fingertips of people looking to quickly connect with building managers, public housing authority representatives, and property management companies to inquire about housing availability and other housing-related questions.",
      link: "https://www.hud.gov/program_offices/housing/mfh/hto/hud_mfhdb",
    },
    {
      title: "Affordable Housing (GoSection8)",
      description: "HCD has partnered with GoSection8 to provide a user-friendly way to list rental properties online. Listings are available to potential Housing Choice Voucher participants who are seeking apartments, duplexes, single-family homes or townhomes in the private market. Help is also provided via a toll-free number 1-888-466-7328.",
      link: "https://www.gosection8.com",
    },
    {
      title: "Miami-Dade Housing Finance Authority",
      description: "Listing of affordable rental housing through HFA's Multifamily Rental Program. Developers of multifamily housing receive low-interest rate loans to produce new or rehabilitated housing and agree to provide rents at affordable rates for persons of low and moderate income.",
      link: "https://www.miamidade.gov/global/housing/hfa.page",
    },
    {
      title: "Florida Housing Finance Corporation",
      description: "Created by the Florida Legislature to help Floridians obtain safe, decent and affordable housing. The site has an online affordable housing locator service to find affordable rental housing around the state.",
      link: "https://www.floridahousing.org",
    },
    {
      title: "Housing Assistance Network of Dade (HAND)",
      description: "Citrus Health Network is the lead agency in the Housing Assistance Network of Dade (HAND) program, a multi-agency partnership with Miami-Dade County and local municipalities making an effort to prevent homelessness by providing temporary rental assistance for eligible low-income individuals and families who are currently homeless or are at risk of becoming homeless.",
      link: "https://www.citrushealth.org",
    },
  ];

  return (
    <Layout>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Housing and Community Development", href: "/" },
          { label: "Affordable Housing Resources" },
        ]}
      />

      <section className="py-6 border-b border-border">
        <div className="gov-container">
          <h1 className="text-3xl font-bold font-heading text-foreground mb-4">
            Affordable Housing Resources
          </h1>
        </div>
      </section>

      <section className="py-10">
        <div className="gov-container max-w-6xl">
          {/* Leasing Opportunities Section */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold font-heading text-foreground mb-2">
              Leasing Opportunities
            </h2>
            <p className="text-muted-foreground mb-6">
              <strong>Affordable Housing Developments funded by the County</strong>
            </p>
            <p className="text-muted-foreground mb-8">
              This is a list of searchable affordable online housing resources. Miami-Dade County has provided funding to developers to build and/or rehabilitate housing in our community. The owners of these properties maintain their own waiting list and application requirements.
            </p>

            <div className="mb-6 flex gap-4">
              <Button variant="outline" asChild>
                <Link to="/affordable-housing/by-name">
                  List of Workforce Housing by Name
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/affordable-housing/by-zip">
                  List of Workforce Housing by Zip Code
                </Link>
              </Button>
            </div>

            <div className="space-y-6">
              {leasingOpportunities.map((property, index) => (
                <Card key={index} className="border-l-4 border-l-primary">
                  <CardHeader>
                    <CardTitle className="text-xl">{property.name}</CardTitle>
                    <CardDescription className="text-base text-foreground">
                      {property.address}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">{property.details}</p>
                    <div className="flex flex-wrap gap-4 text-sm">
                      {property.phone && (
                        <a href={`tel:${property.phone}`} className="text-primary hover:underline">
                          {property.phone}
                        </a>
                      )}
                      {property.email && (
                        <a href={`mailto:${property.email}`} className="text-primary hover:underline">
                          {property.email}
                        </a>
                      )}
                      {property.website && (
                        <a 
                          href={`https://${property.website}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary hover:underline inline-flex items-center gap-1"
                        >
                          {property.website}
                          <ExternalLink size={14} />
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Other Housing Resources Section */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold font-heading text-foreground mb-6">
              Other Housing Resources
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {otherResources.map((resource, index) => (
                <Card key={index} className="hover:border-primary transition-colors">
                  <CardHeader>
                    <CardTitle className="text-lg">{resource.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm mb-4">{resource.description}</p>
                    <a 
                      href={resource.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline inline-flex items-center gap-1 text-sm font-semibold"
                    >
                      Visit Resource
                      <ExternalLink size={14} />
                    </a>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Online Options Section */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold font-heading text-foreground mb-6">
              Online Options
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="hover:border-primary transition-colors">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <Search className="text-primary" size={24} />
                    <CardTitle>HUD Resource Locator</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm mb-4">
                    Find real-time HUD housing information and connect with property managers and housing authorities.
                  </p>
                  <Button variant="outline" asChild>
                    <a 
                      href="https://www.hud.gov/program_offices/housing/mfh/hto/hud_mfhdb" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2"
                    >
                      Search HUD Resources
                      <ExternalLink size={16} />
                    </a>
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:border-primary transition-colors">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <Building className="text-primary" size={24} />
                    <CardTitle>List of Workforce Housing</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm mb-4">
                    Browse affordable housing developments funded by Miami-Dade County.
                  </p>
                  <div className="flex flex-col gap-2">
                    <Button variant="outline" asChild>
                      <Link to="/affordable-housing/by-name">View by Name</Link>
                    </Button>
                    <Button variant="outline" asChild>
                      <Link to="/affordable-housing/by-zip">View by Zip Code</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Contact Information */}
          <Card className="bg-muted">
            <CardHeader>
              <CardTitle className="text-2xl">Housing and Community Development</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="font-semibold">Nathan Kogon, Director</p>
                <p>
                  <strong>Overtown Transit Village North</strong><br />
                  701 NW 1st Court, 16th Floor<br />
                  Miami, FL 33136
                </p>
                <p>
                  <a href="tel:786-469-4100" className="text-primary hover:underline">786-469-4100</a> |{" "}
                  <a href="mailto:hcd@miamidade.gov" className="text-primary hover:underline">hcd@miamidade.gov</a>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </Layout>
  );
};

export default AffordableHousingResources;
