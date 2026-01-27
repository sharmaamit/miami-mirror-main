/**
 * Database Mapping Types
 * Maps form data structure to database schema
 */

export interface FormDataToDatabaseMapping {
  // Step 1: Applicant Information -> person, resident_profile, address, household
  applicant: {
    person: {
      first_name: string; // applicantFirstName
      last_name: string; // applicantLastName
      middle_name: string; // applicantMiddleName
      date_of_birth: string | null; // from householdMembers[0]
      gender: string | null; // sex
      ssn_last4: string | null; // from householdMembers[0].last4SSN
      phone: string; // primaryPhone
      email: string | null; // email
      preferred_language: string; // language
    };
    resident_profile: {
      marital_status: string | null; // maritalStatus
      ethnicity: string | null; // ethnicity array joined
      race: string | null; // ethnicity
      is_homeowner: boolean; // true (always)
      co_applicant_name: string | null; // combined co-applicant name
    };
    address: {
      line1: string; // streetAddress
      line2: string | null; // addressLine2
      city: string; // city
      state: string; // state
      zip_code: string; // zipCode
      country: string; // 'USA'
    };
  };
  
  // Co-Applicant -> person (if exists)
  coApplicant: {
    person: {
      first_name: string; // coApplicantFirstName
      last_name: string; // coApplicantLastName
      middle_name: string | null; // coApplicantMiddleName
      date_of_birth: string | null; // from householdMembers[1]
      gender: string | null; // from householdMembers[1]
      ssn_last4: string | null; // from householdMembers[1].last4SSN
      phone: string | null; // secondaryContact or null
      email: string | null; // null
      preferred_language: string; // language
    };
  };
  
  // Household Members -> person, household_member
  householdMembers: Array<{
    person: {
      first_name: string; // parsed from name
      last_name: string; // parsed from name
      middle_name: string | null; // parsed from name
      date_of_birth: string | null; // birthDate
      gender: string | null; // sex (from demographics)
      ssn_last4: string | null; // last4SSN
      phone: string | null; // null
      email: string | null; // null
      preferred_language: string; // language
    };
    household_member: {
      relationship: string; // relationship
      is_head_of_household: boolean; // true for first member
    };
  }>;
  
  // Employment -> employment
  employments: Array<{
    person_id: string; // UUID reference
    employer_name: string; // employerName
    position: string; // position
    employer_address: string; // addressPhone
    phone: string | null; // from addressPhone
    start_date: string | null; // parsed from timeEmployed
    end_date: string | null; // null for current, date for previous
    pay_rate: number | null; // parsed from payRate
    pay_frequency: string; // payFrequency
    annual_income: number | null; // annualIncome
    is_current: boolean; // true for current, false for previous
  }>;
  
  // Future mappings for other steps
  incomeSources?: Array<{
    person_id: string;
    source_type: string;
    description: string;
    amount: number;
    frequency: string;
  }>;
  
  assets?: Array<{
    person_id: string;
    asset_type: string;
    asset_value: number;
    account_number: string | null;
    annual_income_from_asset: number | null;
  }>;
  
  liabilities?: Array<{
    person_id: string;
    creditor_name: string;
    liability_type: string;
    balance_owed: number;
    monthly_payment: number;
  }>;
  
  property?: {
    is_owned: boolean;
    lender_name: string | null;
    monthly_payment: number | null;
    loan_number: string | null;
    hoa_name: string | null;
    hoa_payment: number | null;
    hoa_phone: string | null;
    special_assessment_fee: number | null;
    has_liens: boolean;
    in_foreclosure: boolean;
    for_sale: boolean;
    for_rent: boolean;
    year_built: number | null;
    homestead_exemption: boolean;
  };
  
  application?: {
    status: string; // 'draft', 'submitted', 'under_review', 'approved', 'denied'
    folio_number: string | null;
    funding_source: string | null;
    consent_verification: boolean;
  };
}

/**
 * Helper function to map form data to database structure
 * This will be used when saving to database
 */
export const mapFormDataToDatabase = (formData: any, language: string): FormDataToDatabaseMapping => {
  // Implementation will be added when we integrate with database
  return {} as FormDataToDatabaseMapping;
};
