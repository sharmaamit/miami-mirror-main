/**
 * PDF Coordinate Calibrator Component
 * 
 * This component helps determine the correct coordinates for PDF fields
 * by allowing you to click on the PDF and see coordinates
 * 
 * Usage: Add this temporarily to help calibrate coordinates
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const PDFCoordinateCalibrator = () => {
  const [coordinates, setCoordinates] = useState<Array<{ field: string; x: number; y: number }>>([]);

  // This would be used with an iframe or PDF viewer
  // For now, it's a placeholder for the calibration tool

  return (
    <Card>
      <CardHeader>
        <CardTitle>PDF Coordinate Calibrator</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          To find correct PDF coordinates:
        </p>
        <ol className="list-decimal list-inside space-y-2 text-sm">
          <li>Open the PDF in Adobe Acrobat or PDF Expert</li>
          <li>Use "Prepare Form" tool (Acrobat) or measure tool</li>
          <li>Note the X,Y position of each field</li>
          <li>Update coordinates in pdfGenerator.ts</li>
        </ol>
        <div className="mt-4 p-3 bg-muted rounded">
          <p className="text-xs font-mono">
            PDF coordinates: (0,0) is bottom-left corner<br/>
            Standard US Letter: 612 x 792 points<br/>
            1 inch = 72 points
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
