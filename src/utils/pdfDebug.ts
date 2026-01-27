/**
 * PDF Debugging Utility
 * 
 * Use this in the browser console to inspect PDF structure and find coordinates
 */

import { PDFDocument } from 'pdf-lib';

export const debugPDF = async (pdfUrl: string) => {
  try {
    const response = await fetch(pdfUrl);
    const arrayBuffer = await response.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    
    const pages = pdfDoc.getPages();
    const firstPage = pages[0];
    const { width, height } = firstPage.getSize();
    
    console.log('=== PDF Information ===');
    console.log(`Size: ${width} x ${height} points`);
    console.log(`Size: ${(width/72).toFixed(2)}" x ${(height/72).toFixed(2)}" inches`);
    
    // Try to get form fields
    try {
      const form = pdfDoc.getForm();
      const fields = form.getFields();
      
      console.log(`\n=== Form Fields (${fields.length}) ===`);
      fields.forEach((field, index) => {
        const fieldType = field.constructor.name;
        const fieldName = field.getName();
        console.log(`${index + 1}. ${fieldName} (${fieldType})`);
      });
      
      return {
        hasFormFields: true,
        fields: fields.map(f => ({
          name: f.getName(),
          type: f.constructor.name,
        })),
        size: { width, height },
      };
    } catch (error) {
      console.log('\n=== No Form Fields Found ===');
      console.log('PDF does not have fillable form fields.');
      console.log('You will need to use text overlays with manual coordinates.');
      
      return {
        hasFormFields: false,
        fields: [],
        size: { width, height },
      };
    }
  } catch (error) {
    console.error('Error debugging PDF:', error);
    throw error;
  }
};

// Usage in browser console:
// import { debugPDF } from '@/utils/pdfDebug';
// await debugPDF('/pdfs/condominium-special-assessments-program-application.pdf');
