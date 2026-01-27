/**
 * PDF Coordinate Mapper
 * 
 * This utility helps map form data to PDF coordinates.
 * 
 * To find the correct coordinates:
 * 1. Open the PDF in a PDF editor (Adobe Acrobat, PDF Expert, etc.)
 * 2. Note the X,Y position of each field (in points, where 1 inch = 72 points)
 * 3. Update the coordinates in pdfGenerator.ts
 * 
 * For a standard US Letter PDF (8.5" x 11"):
 * - Width: 612 points
 * - Height: 792 points
 * - Origin (0,0) is at bottom-left corner
 * - Top of page is around y: 792
 * - Right edge is around x: 612
 */

export interface FieldPosition {
  x: number; // Horizontal position from left edge (in points)
  y: number; // Vertical position from bottom edge (in points)
}

/**
 * Helper to convert inches to points (1 inch = 72 points)
 */
export const inchesToPoints = (inches: number): number => inches * 72;

/**
 * Helper to convert millimeters to points (1 mm = 2.83465 points)
 */
export const mmToPoints = (mm: number): number => mm * 2.83465;

/**
 * Example coordinate mapping for reference
 * Adjust these based on your actual PDF layout
 */
export const EXAMPLE_COORDINATES = {
  // For a typical form, fields might be positioned like:
  lastName: { x: inchesToPoints(1.5), y: inchesToPoints(10.5) }, // 1.5" from left, 10.5" from bottom
  firstName: { x: inchesToPoints(4), y: inchesToPoints(10.5) },
  // ... etc
};
