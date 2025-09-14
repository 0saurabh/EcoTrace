import { Card, CardContent } from '@/components/ui/card';
import { Award, Leaf, Calendar, Download } from 'lucide-react';
import { EWasteItem } from '@/types';

interface CertificateProps {
  item: EWasteItem;
  ownerName?: string;
}

export const Certificate = ({ item, ownerName }: CertificateProps) => {
  const completedDate = item.recyclingReport?.completedAt 
    ? new Date(item.recyclingReport.completedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

  // Download certificate as PDF
  const handleDownload = async () => {
    const element = document.getElementById('certificate');
    if (!element) return;

    const html2pdf = (await import('html2pdf.js')).default;

    const opt = {
      margin: 0.5,
      filename: `certificate-${item.id}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
  };

  return (
    <div className="flex flex-col items-center">
      {/* Download Button (outside certificate) */}
     <button
  onClick={handleDownload}
  className="fixed top-4 right-4 flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg shadow hover:bg-primary/90 z-50"
>
  <Download className="h-5 w-5" />
  Download Certificate
</button>


      {/* Certificate */}
      <div
        id="certificate"
        className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md"
      >
        <Card className="border-4 border-primary/20 shadow-lg w-full">
          <CardContent className="p-8 text-center space-y-6">
            {/* Header */}
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Award className="h-16 w-16 text-primary" />
                <Leaf className="h-6 w-6 text-accent absolute -top-1 -right-1" />
              </div>
            </div>

            {/* Title */}
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-1">
                Certificate of Appreciation
              </h1>
              <p className="text-sm text-muted-foreground">
                For Responsible E-Waste Recycling
              </p>
            </div>

            {/* Recipient */}
            <div className="py-4">
              <p className="text-base mb-2">This certifies that</p>
              <p className="text-xl font-bold text-primary mb-2">
                {ownerName || item.ownerEmail}
              </p>
              <p className="text-sm">has responsibly recycled</p>
            </div>

            {/* Device Info */}
            <div className="bg-accent/5 rounded-lg p-4">
              <p className="text-lg font-semibold mb-1">{item.deviceName}</p>
              <p className="text-sm text-muted-foreground">{item.deviceType}</p>
              {item.recyclingReport && (
                <div className="mt-3 flex justify-center gap-6">
                  <div>
                    <p className="text-xs text-muted-foreground">Weight Recycled</p>
                    <p className="text-base font-bold text-accent">
                      {item.recyclingReport.weight} kg
                    </p>
                  </div>
                  {item.points && item.points > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground">Green Points</p>
                      <p className="text-base font-bold text-accent">{item.points}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Environmental Impact */}
            <div className="py-3">
              <p className="text-sm font-medium mb-1">Environmental Impact</p>
              <p className="text-xs text-muted-foreground">
                By recycling this device, you have helped prevent harmful materials
                from entering landfills and contributed to the recovery of valuable resources.
              </p>
            </div>

            {/* Footer */}
            <div className="pt-4 border-t">
              <div className="flex justify-between text-xs text-gray-700">
                <div className="text-left">
                  <p className="text-muted-foreground">Certificate ID</p>
                  <p className="font-mono">{item.id.slice(0, 8).toUpperCase()}</p>
                </div>
                <div className="text-center">
                  <p className="text-muted-foreground">Issued on</p>
                  <p className="font-medium flex items-center gap-1 justify-center">
                    <Calendar className="h-3 w-3" />
                    {completedDate}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-muted-foreground">Verified by</p>
                  <p className="font-medium">E-Waste Manager</p>
                </div>
              </div>
            </div>

            {/* Thank You */}
            <div className="mt-4 p-3 bg-gradient-to-r from-primary/5 to-accent/5 rounded-lg">
              <p className="text-sm font-semibold text-primary">Thank You!</p>
              <p className="text-xs text-muted-foreground">
                Together, we're building a sustainable future
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
