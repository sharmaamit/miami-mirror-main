import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { Language } from '@/contexts/LanguageContext';

interface ApplicationData {
  // Step 1: Applicant Information - discrete fields
  applicantFirstName: string;
  applicantMiddleName: string;
  applicantLastName: string;
  coApplicantFirstName: string;
  coApplicantMiddleName: string;
  coApplicantLastName: string;
  streetAddress: string;
  addressLine2: string;
  city: string;
  state: string;
  zipCode: string;
  primaryPhone: string;
  secondaryContact: string;
  email: string;
  householdSize: string;
  householdMembers: Array<{
    name: string;
    birthDate: string;
    age: string;
    relationship: string;
    last4SSN: string;
  }>;
  maritalStatus: string;
  sex: string;
  ethnicity: string[];
  otherEthnicity: string;
  
  // Step 2: Employment (to be added)
  employment?: any[];
  
  // Step 3: Income (to be added)
  income?: any[];
  
  // Step 4: Assets (to be added)
  assets?: any[];
  
  // Step 5: Liabilities (to be added)
  liabilities?: any[];
  
  // Step 6: Property (to be added)
  property?: any;
  
  // Step 7: Scope (to be added)
  scopeOfWork?: string;
  
  // Step 8: Signatures (to be added)
  signatures?: any;
}

/**
 * Creates a new PDF from scratch with the application data
 * Formatted to look like a professional government form
 */
export const generateFilledPDF = async (
  data: ApplicationData,
  language: Language = 'en'
): Promise<Uint8Array> => {
  try {
    // Create a new PDF document
    const pdfDoc = await PDFDocument.create();
    
    // Embed fonts
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    
    // Page dimensions (US Letter: 8.5" x 11" = 612 x 792 points)
    const pageWidth = 612;
    const pageHeight = 792;
    
    // Margins - smaller for more content
    const topMargin = 50;
    const bottomMargin = 50;
    const leftMargin = 50;
    const rightMargin = 50;
    const contentWidth = pageWidth - leftMargin - rightMargin;
    const contentStartY = pageHeight - topMargin;
    
    // Create first page
    let page = pdfDoc.addPage([pageWidth, pageHeight]);
    let currentY = contentStartY;
    
    // Helper function to add text
    const addText = (
      text: string,
      x: number,
      y: number,
      size: number = 10,
      bold: boolean = false,
      color: [number, number, number] = rgb(0, 0, 0)
    ) => {
      if (!text) return;
      page.drawText(text, {
        x,
        y,
        size,
        font: bold ? helveticaBoldFont : helveticaFont,
        color,
      });
    };
    
    // Helper function to add a horizontal line
    const addHLine = (x: number, y: number, width: number, thickness: number = 0.5) => {
      page.drawLine({
        start: { x, y },
        end: { x: x + width, y },
        thickness,
        color: rgb(0, 0, 0),
      });
    };
    
    // Helper function to add a vertical line
    const addVLine = (x: number, y: number, height: number, thickness: number = 0.5) => {
      page.drawLine({
        start: { x, y },
        end: { x, y: y - height },
        thickness,
        color: rgb(0, 0, 0),
      });
    };
    
    // Helper function to add a rectangle (for boxes)
    const addRect = (x: number, y: number, width: number, height: number, fill: boolean = false) => {
      page.drawRectangle({
        x,
        y: y - height,
        width,
        height,
        borderColor: rgb(0, 0, 0),
        borderWidth: 0.5,
        color: fill ? rgb(0.95, 0.95, 0.95) : undefined,
      });
    };
    
    // Helper function to add underlined field
    const addField = (label: string, value: string, x: number, y: number, fieldWidth: number = 200) => {
      addText(label, x, y, 9);
      const valueX = x + (label.length * 5) + 5;
      addText(value || '', valueX, y, 10);
      addHLine(valueX, y - 2, fieldWidth, 0.5);
    };
    
    // Helper function to check if we need a new page
    const checkNewPage = (requiredSpace: number = 20) => {
      if (currentY - requiredSpace < bottomMargin) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        currentY = contentStartY;
        return true;
      }
      return false;
    };
    
    // Header Section
    addText('MIAMI-DADE COUNTY', leftMargin, currentY, 14, true);
    addText('PUBLIC HOUSING AND COMMUNITY DEVELOPMENT', leftMargin, currentY - 18, 12, true);
    currentY -= 35;
    
    addText('CONDOMINIUM SPECIAL ASSESSMENTS PROGRAM', leftMargin, currentY, 13, true);
    addText('APPLICATION FOR FINANCIAL ASSISTANCE', leftMargin, currentY - 18, 11, true);
    currentY -= 35;
    
    addHLine(leftMargin, currentY, contentWidth, 1);
    currentY -= 15;
    
    // Section 1: Applicant Information
    addText('SECTION 1: APPLICANT INFORMATION', leftMargin, currentY, 11, true);
    currentY -= 20;
    addHLine(leftMargin, currentY, contentWidth, 0.5);
    currentY -= 10;
    
    // Important Note
    addText('NOTE: THE HOMEOWNER IS CONSIDERED THE APPLICANT', leftMargin, currentY, 9, false, rgb(0.7, 0, 0));
    currentY -= 20;
    
    // Name fields in a row - combine discrete fields
    const nameRowY = currentY;
    const applicantLastName = data.applicantLastName || '';
    const applicantFirstName = data.applicantFirstName || '';
    const applicantMiddleName = data.applicantMiddleName || '';
    const applicantFullName = `${applicantFirstName} ${applicantMiddleName} ${applicantLastName}`.trim().replace(/\s+/g, ' ');
    
    addText('Last Name:', leftMargin, nameRowY, 9);
    const lastNameValueX = leftMargin + 70;
    addText(applicantLastName, lastNameValueX, nameRowY, 10);
    addHLine(lastNameValueX, nameRowY - 2, 180, 0.5);
    
    addText('First Name:', leftMargin + 280, nameRowY, 9);
    const firstNameValueX = leftMargin + 350;
    addText(applicantFirstName, firstNameValueX, nameRowY, 10);
    addHLine(firstNameValueX, nameRowY - 2, 180, 0.5);
    currentY -= 25;
    
    // Co-Applicant - combine discrete fields
    const coApplicantFirstName = data.coApplicantFirstName || '';
    const coApplicantMiddleName = data.coApplicantMiddleName || '';
    const coApplicantLastName = data.coApplicantLastName || '';
    const coApplicantFullName = `${coApplicantFirstName} ${coApplicantMiddleName} ${coApplicantLastName}`.trim().replace(/\s+/g, ' ');
    
    addText('Co-Applicant\'s Full Name (if applicable):', leftMargin, currentY, 9);
    const coAppX = leftMargin + 200;
    addText(coApplicantFullName, coAppX, currentY, 10);
    addHLine(coAppX, currentY - 2, 300, 0.5);
    currentY -= 25;
    
    // Address - combine street address and line 2
    const fullAddress = [data.streetAddress, data.addressLine2].filter(Boolean).join(', ');
    addText('Street Address:', leftMargin, currentY, 9);
    const addressX = leftMargin + 100;
    addText(fullAddress, addressX, currentY, 10);
    addHLine(addressX, currentY - 2, 400, 0.5);
    currentY -= 25;
    
    // City, State, Zip in a row
    const cityStateZipY = currentY;
    addText('City:', leftMargin, cityStateZipY, 9);
    const cityX = leftMargin + 40;
    addText(data.city || '', cityX, cityStateZipY, 10);
    addHLine(cityX, cityStateZipY - 2, 120, 0.5);
    
    addText('State:', leftMargin + 190, cityStateZipY, 9);
    const stateX = leftMargin + 230;
    addText(data.state || '', stateX, cityStateZipY, 10);
    addHLine(stateX, cityStateZipY - 2, 50, 0.5);
    
    addText('Zip Code:', leftMargin + 310, cityStateZipY, 9);
    const zipX = leftMargin + 370;
    addText(data.zipCode || '', zipX, cityStateZipY, 10);
    addHLine(zipX, cityStateZipY - 2, 80, 0.5);
    currentY -= 25;
    
    // Phone numbers
    const phoneRowY = currentY;
    addText('Home Phone:', leftMargin, phoneRowY, 9);
    const homePhoneX = leftMargin + 80;
    addText(data.primaryPhone || '', homePhoneX, phoneRowY, 10);
    addHLine(homePhoneX, phoneRowY - 2, 120, 0.5);
    
    addText('Alternate Phone:', leftMargin + 240, phoneRowY, 9);
    const altPhoneX = leftMargin + 330;
    addText(data.secondaryContact || '', altPhoneX, phoneRowY, 10);
    addHLine(altPhoneX, phoneRowY - 2, 120, 0.5);
    currentY -= 30;
    
    // Household Size
    addText('Household Size (Total # of people):', leftMargin, currentY, 9);
    const sizeX = leftMargin + 200;
    addText(data.householdSize || '', sizeX, currentY, 10);
    addHLine(sizeX, currentY - 2, 50, 0.5);
    currentY -= 30;
    
    // Household Roster Table with borders
    addText('HOUSEHOLD ROSTER', leftMargin, currentY, 11, true);
    currentY -= 12; // Move instruction text up (closer to title)
    addText('(List all household members including yourself)', leftMargin, currentY, 8);
    currentY -= 25; // More space between instruction and table (move table down)
    
    // Table dimensions - adjusted column widths to prevent overlap
    const tableStartX = leftMargin;
    const tableWidth = contentWidth;
    const rowHeight = 22;
    const padding = 4;
    
    // Column widths - ensure they fit within table width
    const colWidths = {
      name: 160,
      birthDate: 90,
      age: 40,
      relationship: 110,
      last4SSN: 70,
    };
    
    // Calculate column start positions
    const colStarts = {
      name: tableStartX + padding,
      birthDate: tableStartX + colWidths.name + padding,
      age: tableStartX + colWidths.name + colWidths.birthDate + padding,
      relationship: tableStartX + colWidths.name + colWidths.birthDate + colWidths.age + padding,
      last4SSN: tableStartX + colWidths.name + colWidths.birthDate + colWidths.age + colWidths.relationship + padding,
    };
    
    // Calculate right edge of table (for proper border closure)
    const tableRightEdge = tableStartX + tableWidth;
    
    // Table header row
    const headerY = currentY;
    const headerTop = headerY + rowHeight;
    
    // Draw header box with all borders (including left border)
    addRect(tableStartX, headerTop, tableWidth, rowHeight);
    
    // Draw left border explicitly
    addVLine(tableStartX, headerY, rowHeight);
    
    // Draw vertical lines for columns (including right border)
    addVLine(colStarts.birthDate - padding, headerY, rowHeight);
    addVLine(colStarts.age - padding, headerY, rowHeight);
    addVLine(colStarts.relationship - padding, headerY, rowHeight);
    addVLine(colStarts.last4SSN - padding, headerY, rowHeight);
    addVLine(tableRightEdge, headerY, rowHeight); // Right border
    
    // Header text - centered vertically
    const headerTextY = headerY + (rowHeight / 2) - 3;
    addText('Name', colStarts.name, headerTextY, 9, true);
    addText('Birth Date', colStarts.birthDate, headerTextY, 9, true);
    addText('Age', colStarts.age, headerTextY, 9, true);
    addText('Relationship', colStarts.relationship, headerTextY, 9, true);
    addText('Last 4 SSN', colStarts.last4SSN, headerTextY, 9, true);
    
    currentY -= rowHeight;
    
    // Table data rows - filter out completely empty members to avoid printing empty rows
    // A member is considered valid only if they have a non-empty name (trimmed)
    const validMembers = data.householdMembers.filter(member => {
      if (!member) return false;
      const name = (member.name || '').trim();
      // Must have a name with at least one character
      return name.length > 0;
    });
    
    // Only render rows for valid members
    validMembers.forEach((member, index) => {
      // Double-check: skip if name is empty (safety check)
      const memberName = (member.name || '').trim();
      if (memberName.length === 0) {
        return; // Skip this iteration
      }
      
      checkNewPage(rowHeight + 5);
      
      const rowY = currentY;
      const rowTop = rowY + rowHeight;
      
      // Draw row box with all borders (including left border)
      addRect(tableStartX, rowTop, tableWidth, rowHeight);
      
      // Draw left border explicitly
      addVLine(tableStartX, rowY, rowHeight);
      
      // Draw vertical lines for columns (including right border)
      addVLine(colStarts.birthDate - padding, rowY, rowHeight);
      addVLine(colStarts.age - padding, rowY, rowHeight);
      addVLine(colStarts.relationship - padding, rowY, rowHeight);
      addVLine(colStarts.last4SSN - padding, rowY, rowHeight);
      addVLine(tableRightEdge, rowY, rowHeight); // Right border - ensure it's drawn
      
      // Row data - centered vertically, with text truncation to prevent overlap
      const rowTextY = rowY + (rowHeight / 2) - 3;
      
      // Truncate text if too long to fit in column
      const truncateText = (text: string, maxWidth: number): string => {
        if (!text) return '';
        const maxChars = Math.floor(maxWidth / 5); // Approximate chars per point
        return text.length > maxChars ? text.substring(0, maxChars - 1) + '...' : text;
      };
      
      // Render member data
      addText(truncateText(memberName, colWidths.name - padding * 2), colStarts.name, rowTextY, 9);
      
      if (member.birthDate) {
        const dateStr = member.birthDate.split('T')[0]; // Format: YYYY-MM-DD
        addText(dateStr, colStarts.birthDate, rowTextY, 9);
      }
      
      addText(member.age || '', colStarts.age, rowTextY, 9);
      addText(truncateText(member.relationship || '', colWidths.relationship - padding * 2), colStarts.relationship, rowTextY, 9);
      addText(member.last4SSN || '', colStarts.last4SSN, rowTextY, 9);
      
      currentY -= rowHeight;
    });
    
    // Draw bottom border of table (only if we have valid rows)
    if (validMembers.length > 0) {
      addHLine(tableStartX, currentY, tableWidth, 0.5);
    }
    
    currentY -= 20;
    checkNewPage(80);
    
    // Section 2: Demographic Information
    addText('SECTION 2: DEMOGRAPHIC INFORMATION', leftMargin, currentY, 11, true);
    currentY -= 20;
    addHLine(leftMargin, currentY, contentWidth, 0.5);
    currentY -= 15;
    
    // Marital Status
    addText('Marital Status:', leftMargin, currentY, 9);
    const maritalStartX = leftMargin + 100;
    const maritalSpacing = 100;
    const checkboxSize = 10;
    
    // Checkboxes with labels - properly positioned
    const maritalY = currentY;
    const checkboxTop = maritalY + checkboxSize;
    
    // Married checkbox
    addRect(maritalStartX, checkboxTop, checkboxSize, checkboxSize);
    addText('Married', maritalStartX + checkboxSize + 5, maritalY, 9);
    if (data.maritalStatus === 'married') {
      addText('X', maritalStartX + 2.5, maritalY + 1, 9, true);
    }
    
    // Unmarried checkbox
    addRect(maritalStartX + maritalSpacing, checkboxTop, checkboxSize, checkboxSize);
    addText('Unmarried', maritalStartX + maritalSpacing + checkboxSize + 5, maritalY, 9);
    if (data.maritalStatus === 'unmarried') {
      addText('X', maritalStartX + maritalSpacing + 2.5, maritalY + 1, 9, true);
    }
    
    // Separated checkbox
    addRect(maritalStartX + (maritalSpacing * 2), checkboxTop, checkboxSize, checkboxSize);
    addText('Separated', maritalStartX + (maritalSpacing * 2) + checkboxSize + 5, maritalY, 9);
    if (data.maritalStatus === 'separated') {
      addText('X', maritalStartX + (maritalSpacing * 2) + 2.5, maritalY + 1, 9, true);
    }
    currentY -= 25;
    
    // Sex
    addText('Sex:', leftMargin, currentY, 9);
    const sexStartX = leftMargin + 50;
    const sexSpacing = 100;
    
    const sexY = currentY;
    const sexCheckboxTop = sexY + checkboxSize;
    
    // Female checkbox
    addRect(sexStartX, sexCheckboxTop, checkboxSize, checkboxSize);
    addText('Female', sexStartX + checkboxSize + 5, sexY, 9);
    if (data.sex === 'female') {
      addText('X', sexStartX + 2.5, sexY + 1, 9, true);
    }
    
    // Male checkbox
    addRect(sexStartX + sexSpacing, sexCheckboxTop, checkboxSize, checkboxSize);
    addText('Male', sexStartX + sexSpacing + checkboxSize + 5, sexY, 9);
    if (data.sex === 'male') {
      addText('X', sexStartX + sexSpacing + 2.5, sexY + 1, 9, true);
    }
    currentY -= 30;
    
    // Ethnicity
    addText('Ethnicity (check all that apply):', leftMargin, currentY, 9);
    currentY -= 20;
    
    const ethnicityOptions = [
      { key: 'american-indian', label: 'American Indian or Alaska Native' },
      { key: 'asian-pacific', label: 'Asian or Pacific Islander' },
      { key: 'african-american', label: 'Black or African American' },
      { key: 'hispanic', label: 'Hispanic or Latino' },
      { key: 'white', label: 'White' },
      { key: 'other', label: 'Other (Specify):' },
    ];
    
    ethnicityOptions.forEach((option) => {
      checkNewPage(20);
      const isChecked = data.ethnicity.includes(option.key);
      const checkboxX = leftMargin;
      const checkboxTopY = currentY + checkboxSize;
      
      // Draw checkbox box
      addRect(checkboxX, checkboxTopY, checkboxSize, checkboxSize);
      
      // Add X if checked
      if (isChecked) {
        addText('X', checkboxX + 2.5, currentY + 1, 9, true);
      }
      
      // Add label
      addText(option.label, checkboxX + checkboxSize + 5, currentY, 9);
      
      // Add "Other" specification field if needed
      if (option.key === 'other' && data.otherEthnicity) {
        const otherX = leftMargin + 180;
        addText(data.otherEthnicity, otherX, currentY, 9);
        addHLine(otherX, currentY - 2, 200, 0.5);
      }
      currentY -= 20;
    });
    
    // Footer
    const footerY = bottomMargin + 15;
    addHLine(leftMargin, footerY, contentWidth, 0.5);
    addText(`Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, leftMargin, footerY - 12, 7);
    addText('Page 1', pageWidth - rightMargin - 30, footerY - 12, 7);
    
    // Save the PDF
    const pdfBytes = await pdfDoc.save();
    
    console.log('✓ PDF generated successfully with professional formatting');
    
    return pdfBytes;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};

/**
 * Downloads the generated PDF
 */
export const downloadPDF = (pdfBytes: Uint8Array, filename: string) => {
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Opens the PDF in a new window for printing
 */
export const printPDF = (pdfBytes: Uint8Array) => {
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const printWindow = window.open(url, '_blank');
  if (printWindow) {
    printWindow.onload = () => {
      printWindow.print();
    };
  }
  // Clean up after a delay
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
