/**
 * Utility to inspect PDF form fields
 * Run this in the browser console to see available form fields
 */
import { PDFDocument } from 'pdf-lib';

export const inspectPDFFields = async (pdfUrl: string) => {
  try {
    const response = await fetch(pdfUrl);
    const arrayBuffer = await response.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    
    const form = pdfDoc.getForm();
    const fields = form.getFields();
    
    console.log('=== PDF Form Fields ===');
    fields.forEach((field, index) => {
      const fieldType = field.constructor.name;
      const fieldName = field.getName();
      console.log(`${index + 1}. ${fieldName} (${fieldType})`);
    });
    
    return fields.map(f => ({
      name: f.getName(),
      type: f.constructor.name,
    }));
  } catch (error) {
    console.error('Error inspecting PDF:', error);
    return [];
  }
};

// Usage in browser console:
// import { inspectPDFFields } from '@/services/pdfFieldInspector';
// inspectPDFFields('/pdfs/condominium-special-assessments-program-application.pdf');
