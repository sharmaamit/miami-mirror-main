/**
 * Azure AI Agent Service
 * Tracks user information and actions to provide intelligent guidance
 * 
 * This service uses Azure OpenAI Service to:
 * - Track user progress through the application
 * - Identify missing or incomplete information
 * - Provide contextual guidance
 * - Pre-populate fields when possible
 * - Suggest next steps
 */

export interface UserContext {
  eligibilityData?: {
    householdSize: number;
    annualIncome: number;
    primaryResidence: string;
    homestead: string;
    investment: string;
  };
  currentStep: number;
  completedSteps: number[];
  formData: Record<string, any>;
  missingFields: string[];
  userActions: Array<{
    action: string;
    timestamp: Date;
    step: number;
  }>;
}

export interface GuidanceResponse {
  message: string;
  suggestedFields: string[];
  nextAction?: string;
  confidence: number;
}

/**
 * Azure OpenAI Service Configuration
 * Replace with your Azure OpenAI endpoint and key
 * In Vite, use import.meta.env instead of process.env
 */
const AZURE_OPENAI_CONFIG = {
  endpoint: import.meta.env.VITE_AZURE_OPENAI_ENDPOINT || '',
  apiKey: import.meta.env.VITE_AZURE_OPENAI_API_KEY || '',
  deploymentName: import.meta.env.VITE_AZURE_OPENAI_DEPLOYMENT || 'gpt-4',
  apiVersion: '2024-02-15-preview',
};

/**
 * Get intelligent guidance based on user context
 */
export const getGuidance = async (context: UserContext): Promise<GuidanceResponse> => {
  // For now, return rule-based guidance
  // In production, this would call Azure OpenAI Service
  
  const missingFields = context.missingFields || [];
  const currentStep = context.currentStep;
  
  // Helper function to convert field IDs to human-readable names
  const getFieldName = (fieldId: string): string => {
    if (fieldId.startsWith('member-')) {
      const parts = fieldId.split('-');
      const fieldType = parts[parts.length - 1];
      const fieldNames: Record<string, string> = {
        'name': 'Name',
        'birthDate': 'Birth Date',
        'relationship': 'Relationship',
        'last4SSN': 'Last 4 digits of SSN',
      };
      return fieldNames[fieldType] || fieldType;
    }
    
    const fieldMessages: Record<string, string> = {
      'applicantFirstName': 'First Name',
      'applicantLastName': 'Last Name',
      'streetAddress': 'Street Address',
      'city': 'City',
      'state': 'State',
      'zipCode': 'Zip Code',
      'primaryPhone': 'Primary Phone',
      'householdSize': 'Household Size',
    };
    
    return fieldMessages[fieldId] || fieldId;
  };

  // Rule-based guidance (can be enhanced with Azure OpenAI)
  if (missingFields.length > 0) {
    const fieldMessages: Record<string, string> = {
      'applicantFirstName': 'We need your first name to get started',
      'applicantLastName': 'Please provide your last name',
      'streetAddress': 'Your address helps us verify your property',
      'city': 'Which city do you live in?',
      'state': 'Please select your state',
      'zipCode': 'We need your zip code',
      'primaryPhone': 'How can we reach you?',
      'householdSize': 'How many people live in your household?',
      'employeeName': 'Please enter the employee name',
      'employerName': 'We need the employer name',
      'position': 'What is the job position?',
      'employerAddress': 'Please provide the employer address',
      'employerPhone': 'We need the employer phone number',
      'timeEmployed': 'How long have you been employed?',
      'employmentType': 'Please select the employment type',
      'payFrequency': 'How often do you get paid?',
      'payRate': 'What is your pay rate?',
      'annualIncome': 'We need your annual income',
      'previousEmployment': 'Since you\'ve been employed less than 2 years, we need your previous employment information',
    };
    
    const firstMissing = missingFields[0];
    let message = fieldMessages[firstMissing];
    
    // For household member fields, create human-readable message
    if (!message && firstMissing.startsWith('member-')) {
      const fieldName = getFieldName(firstMissing);
      message = `Please provide the ${fieldName.toLowerCase()} for this household member`;
    }
    
    // Fallback to human-readable field name
    if (!message) {
      message = `Please complete: ${getFieldName(firstMissing)}`;
    }
    
    return {
      message,
      suggestedFields: [firstMissing],
      nextAction: `Fill in ${getFieldName(firstMissing)}`,
      confidence: 0.8,
    };
  }
  
  // If eligibility data exists, use it to pre-populate
  if (context.eligibilityData && currentStep === 1) {
    return {
      message: 'We already know your household size from the eligibility check. Let\'s continue with your personal information.',
      suggestedFields: [],
      nextAction: 'Continue filling your personal details',
      confidence: 0.9,
    };
  }
  
  return {
    message: 'You\'re making great progress! Keep going.',
    suggestedFields: [],
    confidence: 0.7,
  };
};

/**
 * Call Azure OpenAI Service for intelligent guidance
 * Uncomment and configure when Azure OpenAI is set up
 */
/*
export const getAIGuidance = async (context: UserContext): Promise<GuidanceResponse> => {
  try {
    const response = await fetch(
      `${AZURE_OPENAI_CONFIG.endpoint}/openai/deployments/${AZURE_OPENAI_CONFIG.deploymentName}/chat/completions?api-version=${AZURE_OPENAI_CONFIG.apiVersion}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': AZURE_OPENAI_CONFIG.apiKey,
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: `You are an AI assistant helping users complete a condo loan application. 
              Analyze the user's progress and provide helpful, concise guidance. 
              Focus on missing required fields and suggest next steps.`,
            },
            {
              role: 'user',
              content: `Current step: ${context.currentStep}. 
              Missing fields: ${context.missingFields.join(', ')}. 
              Eligibility data: ${JSON.stringify(context.eligibilityData)}. 
              Provide guidance.`,
            },
          ],
          temperature: 0.7,
          max_tokens: 200,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Azure OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    const guidance = data.choices[0]?.message?.content || 'Continue with your application.';
    
    return {
      message: guidance,
      suggestedFields: context.missingFields,
      confidence: 0.85,
    };
  } catch (error) {
    console.error('Error calling Azure OpenAI:', error);
    // Fallback to rule-based guidance
    return getGuidance(context);
  }
};
*/

/**
 * Track user action for context building
 */
export const trackUserAction = (action: string, step: number, context: UserContext): UserContext => {
  return {
    ...context,
    userActions: [
      ...context.userActions,
      {
        action,
        timestamp: new Date(),
        step,
      },
    ],
  };
};

/**
 * Identify missing required fields
 * Returns fields in top-to-bottom order as they appear in the form
 */
export const identifyMissingFields = (formData: Record<string, any>, step: number): string[] => {
  const missing: string[] = [];
  
  if (step === 1) {
    // Order matters - fields appear in this order from top to bottom
    if (!formData.applicantFirstName) missing.push('applicantFirstName');
    if (!formData.applicantLastName) missing.push('applicantLastName');
    if (!formData.streetAddress) missing.push('streetAddress');
    if (!formData.city) missing.push('city');
    if (!formData.state) missing.push('state');
    if (!formData.zipCode) missing.push('zipCode');
    if (!formData.primaryPhone) missing.push('primaryPhone');
    if (!formData.email) missing.push('email');
    if (!formData.householdSize) missing.push('householdSize');
    if (!formData.maritalStatus) missing.push('maritalStatus');
    if (!formData.sex) missing.push('sex');
    if (!formData.ethnicity || formData.ethnicity.length === 0) missing.push('ethnicity');
    
    // Validate household members
    if (formData.householdMembers && formData.householdMembers.length > 0) {
      formData.householdMembers.forEach((member: any, index: number) => {
        if (!member.name || !member.name.trim()) {
          missing.push(`member-${member.id}-name`);
        }
        if (!member.birthDate) {
          missing.push(`member-${member.id}-birthDate`);
        }
        if (!member.relationship || !member.relationship.trim()) {
          missing.push(`member-${member.id}-relationship`);
        }
        if (!member.last4SSN || member.last4SSN.length !== 4) {
          missing.push(`member-${member.id}-last4SSN`);
        }
      });
    }
  }
  
  if (step === 2) {
    // Get all household members who are 18 or older
    const adults = (formData.householdMembers || []).filter((member: any) => {
      const ageStr = member.age || "0";
      const yearsMatch = ageStr.match(/(\d+)\s*years?/);
      const years = yearsMatch ? parseInt(yearsMatch[1]) : 0;
      return years >= 18;
    });

    if (adults.length === 0) {
      return missing; // No employment required
    }

    // Validate employment for each adult
    adults.forEach((member: any) => {
      const employment = formData.employments?.[member.id];
      
      if (!employment || !employment.current) {
        // No employment data at all - all fields missing
        missing.push(`employment-${member.id}-employeeName`);
        missing.push(`employment-${member.id}-employerName`);
        missing.push(`employment-${member.id}-position`);
        missing.push(`employment-${member.id}-employerAddress`);
        missing.push(`employment-${member.id}-employerPhone`);
        missing.push(`employment-${member.id}-timeEmployed`);
        missing.push(`employment-${member.id}-employmentType`);
        missing.push(`employment-${member.id}-payRate`);
        missing.push(`employment-${member.id}-payFrequency`);
        missing.push(`employment-${member.id}-annualIncome`);
        return;
      }

      const current = employment.current;
      
      // If "no employment" is selected, that's valid - skip validation
      if (current.noPreviousHistory === true) {
        return;
      }

      // Check required fields for current employment (in order they appear)
      if (!current.employeeName || !current.employeeName.trim()) {
        missing.push(`employment-${member.id}-employeeName`);
      }
      if (!current.employerName || !current.employerName.trim()) {
        missing.push(`employment-${member.id}-employerName`);
      }
      if (!current.position || !current.position.trim()) {
        missing.push(`employment-${member.id}-position`);
      }
      if (!current.employerAddress || !current.employerAddress.trim()) {
        missing.push(`employment-${member.id}-employerAddress`);
      }
      if (!current.employerPhone || !current.employerPhone.trim()) {
        missing.push(`employment-${member.id}-employerPhone`);
      }
      if (!current.timeEmployed || !current.timeEmployed.trim()) {
        missing.push(`employment-${member.id}-timeEmployed`);
      }
      if (!current.employmentType || !current.employmentType.trim()) {
        missing.push(`employment-${member.id}-employmentType`);
      }
      if (!current.payFrequency || !current.payFrequency.trim()) {
        missing.push(`employment-${member.id}-payFrequency`);
      }
      if (!current.payRate || !current.payRate.trim()) {
        missing.push(`employment-${member.id}-payRate`);
      }
      if (!current.annualIncome || !current.annualIncome.trim()) {
        missing.push(`employment-${member.id}-annualIncome`);
      }

      // If time employed < 2 years, previous employment is required
      const timeEmployedNum = parseFloat(current.timeEmployed) || 0;
      const isLessThan2Years = timeEmployedNum > 0 && timeEmployedNum < 2;

      if (isLessThan2Years) {
        const previous = employment.previous || [];
        const hasNoPreviousHistory = previous.some((prev: any) => prev.noPreviousHistory === true);
        
        if (!hasNoPreviousHistory && previous.length === 0) {
          // Need to add previous employment or certify no previous history
          missing.push(`employment-${member.id}-previousEmployment`);
        } else if (!hasNoPreviousHistory) {
          // Validate previous employment fields
          const actualPrevious = previous.filter((prev: any) => prev.noPreviousHistory !== true);
          if (actualPrevious.length > 0) {
            actualPrevious.forEach((prev: any, prevIndex: number) => {
              if (!prev.employerName || !prev.employerName.trim()) {
                missing.push(`employment-${member.id}-prev-${prevIndex}-employerName`);
              }
              if (!prev.position || !prev.position.trim()) {
                missing.push(`employment-${member.id}-prev-${prevIndex}-position`);
              }
              if (!prev.employerAddress || !prev.employerAddress.trim()) {
                missing.push(`employment-${member.id}-prev-${prevIndex}-employerAddress`);
              }
              if (!prev.employerPhone || !prev.employerPhone.trim()) {
                missing.push(`employment-${member.id}-prev-${prevIndex}-employerPhone`);
              }
              if (!prev.timeEmployed || !prev.timeEmployed.trim()) {
                missing.push(`employment-${member.id}-prev-${prevIndex}-timeEmployed`);
              }
              if (!prev.employmentType || !prev.employmentType.trim()) {
                missing.push(`employment-${member.id}-prev-${prevIndex}-employmentType`);
              }
              if (!prev.payFrequency || !prev.payFrequency.trim()) {
                missing.push(`employment-${member.id}-prev-${prevIndex}-payFrequency`);
              }
              if (!prev.payRate || !prev.payRate.trim()) {
                missing.push(`employment-${member.id}-prev-${prevIndex}-payRate`);
              }
              if (!prev.annualIncome || !prev.annualIncome.trim()) {
                missing.push(`employment-${member.id}-prev-${prevIndex}-annualIncome`);
              }
            });
          }
        }
      }
    });
  }
  
  return missing;
};
