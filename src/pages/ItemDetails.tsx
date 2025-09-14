import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useStore } from '@/store/useStore';
import { StatusBadge } from '@/components/StatusBadge';
import { Timeline } from '@/components/Timeline';
import { ItemStatus } from '@/types';
import { toast } from '@/hooks/use-toast';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, QrCode, MapPin, Calendar, Package, FileText, Weight, Download, CheckCircle, Clock, Award } from 'lucide-react';
import { Certificate } from '@/components/Certificate';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { session, getItemById, updateItemStatus, addRecyclingReport } = useStore();
  const [item, setItem] = useState<ReturnType<typeof getItemById>>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [statusPopupOpen, setStatusPopupOpen] = useState(false);
  const [certificateDialogOpen, setCertificateDialogOpen] = useState(false);
  const certificateRef = useRef<HTMLDivElement>(null);
  const [reportData, setReportData] = useState({
    notes: '',
    weight: '',
    materials: '',
  });

  useEffect(() => {
    if (!session) {
      navigate('/login');
      return;
    }
    if (id) {
      const fetchedItem = getItemById(id);
      if (!fetchedItem) {
        navigate(-1);
        return;
      }
      setItem(fetchedItem);
      
      // Show status popup when page loads (simulating QR code scan)
      const urlParams = new URLSearchParams(window.location.search);
      const fromQR = urlParams.get('qr') === 'true';
      
      if (fromQR || !session.role || session.role === 'citizen') {
        setStatusPopupOpen(true);
        if (fetchedItem.status === 'recycled') {
          setCertificateDialogOpen(true);
        }
      }
    }
  }, [id, session, navigate, getItemById]);

  if (!item || !session) return null;

  const canUpdateStatus = session.role === 'recycler' || session.role === 'admin';

  const handleStatusUpdate = (newStatus: ItemStatus) => {
    updateItemStatus(item.id, newStatus);
    setItem(getItemById(item.id));
    toast({
      title: "Status Updated",
      description: `Item status changed to ${newStatus}`,
    });
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const report = {
      notes: reportData.notes,
      weight: parseFloat(reportData.weight),
      materialsRecovered: reportData.materials.split(',').map(m => m.trim()),
      completedAt: new Date().toISOString(),
      completedBy: session.email,
    };

    addRecyclingReport(item.id, report);
    updateItemStatus(item.id, 'recycled');
    setItem(getItemById(item.id));
    
    toast({
      title: "Recycling Report Added",
      description: "The item has been marked as recycled",
    });
    
    setDialogOpen(false);
    setReportData({ notes: '', weight: '', materials: '' });
  };

  const downloadCertificate = async () => {
    if (!certificateRef.current) return;
    
    try {
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight) * 25.4;
      
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = (pdfHeight - imgHeight * ratio) / 2;
      
      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`certificate-${item.id}.pdf`);
      
      toast({
        title: "Certificate Downloaded",
        description: "Your recycling certificate has been saved",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Unable to download certificate. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container py-8 max-w-4xl">
        {/* Status Popup Dialog */}
        <Dialog open={statusPopupOpen && item.status !== 'recycled'} onOpenChange={setStatusPopupOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-center text-2xl">
                {item.status === 'registered' && (
                  <div className="flex flex-col items-center gap-4">
                    <CheckCircle className="h-16 w-16 text-green-500" />
                    <span>Product Registered Successfully</span>
                  </div>
                )}
                {item.status === 'processing' && (
                  <div className="flex flex-col items-center gap-4">
                    <Clock className="h-16 w-16 text-blue-500 animate-pulse" />
                    <span>Product Being Processed</span>
                  </div>
                )}
                {item.status === 'received' && (
                  <div className="flex flex-col items-center gap-4">
                    <Package className="h-16 w-16 text-purple-500" />
                    <span>Product Received</span>
                  </div>
                )}
              </DialogTitle>
              <DialogDescription className="text-center pt-4">
                {item.status === 'registered' && "✅ Your product has been registered successfully."}
                {item.status === 'processing' && "🔄 Your product is being processed. Thank you!"}
                {item.status === 'received' && "📦 Your product has been received at our recycling facility."}
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-center pt-4">
              <Button onClick={() => setStatusPopupOpen(false)} className="bg-gradient-primary">
                View Details
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Certificate Dialog */}
        <Dialog open={certificateDialogOpen} onOpenChange={setCertificateDialogOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle className="text-center text-2xl flex items-center justify-center gap-2">
                <Award className="h-8 w-8 text-primary" />
                Recycling Complete!
              </DialogTitle>
              <DialogDescription className="text-center">
                Thank you for your contribution to a sustainable future
              </DialogDescription>
            </DialogHeader>
            <div ref={certificateRef}>
              <Certificate item={item} />
            </div>
            <div className="flex justify-center gap-4 pt-4">
              <Button onClick={downloadCertificate} className="bg-gradient-primary">
                <Download className="mr-2 h-4 w-4" />
                Download Certificate (PDF)
              </Button>
              <Button variant="outline" onClick={() => setCertificateDialogOpen(false)}>
                Close
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl">{item.deviceName}</CardTitle>
                    <CardDescription className="mt-2">
                      <span className="flex items-center gap-2">
                        <Package className="h-4 w-4" />
                        {item.deviceType} • {item.condition}
                      </span>
                    </CardDescription>
                  </div>
                  <StatusBadge status={item.status} className="scale-110" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Location</p>
                    <p className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {item.location}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Registered</p>
                    <p className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">Owner</p>
                  <p>{item.ownerEmail}</p>
                </div>

                {item.photo && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Photo</p>
                    <img 
                      src={item.photo} 
                      alt={item.deviceName}
                      className="rounded-lg w-full max-h-64 object-cover"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Status Timeline */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Status Timeline</CardTitle>
                <CardDescription>Track the journey of this item</CardDescription>
              </CardHeader>
              <CardContent>
                <Timeline statusHistory={item.statusHistory} />
              </CardContent>
            </Card>

            {/* Recycling Report */}
            {item.recyclingReport && (
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Recycling Report
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Notes</p>
                    <p>{item.recyclingReport.notes}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Weight</p>
                      <p className="flex items-center gap-1">
                        <Weight className="h-4 w-4" />
                        {item.recyclingReport.weight} kg
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Completed By</p>
                      <p>{item.recyclingReport.completedBy}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Materials Recovered</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {item.recyclingReport.materialsRecovered.map((material, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm"
                        >
                          {material}
                        </span>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* QR Code */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="h-5 w-5" />
                  QR Code
                </CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center">
                <div className="p-4 bg-white rounded-lg">
                  <QRCodeSVG value={`${window.location.origin}/item/${item.id}?qr=true`} size={160} />
                </div>
              </CardContent>
              <CardContent>
                <p className="text-center text-sm font-mono bg-muted p-2 rounded">
                  {item.qrCode}
                </p>
              </CardContent>
            </Card>

            {/* Actions */}
            {canUpdateStatus && item.status !== 'recycled' && (
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle>Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <Label>Update Status</Label>
                    <Select
                      value={item.status}
                      onValueChange={(value) => handleStatusUpdate(value as ItemStatus)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="registered">Registered</SelectItem>
                        <SelectItem value="received">Received</SelectItem>
                        <SelectItem value="processing">In Process</SelectItem>
                        <SelectItem value="recycled">Recycled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {item.status === 'processing' && (
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="w-full bg-gradient-primary">
                          Complete Recycling
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add Recycling Report</DialogTitle>
                          <DialogDescription>
                            Provide details about the recycling process
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleReportSubmit} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="notes">Notes</Label>
                            <Textarea
                              id="notes"
                              placeholder="Describe the recycling process..."
                              value={reportData.notes}
                              onChange={(e) => setReportData({ ...reportData, notes: e.target.value })}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="weight">Weight (kg)</Label>
                            <Input
                              id="weight"
                              type="number"
                              step="0.01"
                              placeholder="2.5"
                              value={reportData.weight}
                              onChange={(e) => setReportData({ ...reportData, weight: e.target.value })}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="materials">Materials Recovered</Label>
                            <Input
                              id="materials"
                              placeholder="Aluminum, Copper, Plastic (comma-separated)"
                              value={reportData.materials}
                              onChange={(e) => setReportData({ ...reportData, materials: e.target.value })}
                              required
                            />
                          </div>
                          <Button type="submit" className="w-full bg-gradient-primary">
                            Submit Report
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Points */}
            {item.points > 0 && (
              <Card className="shadow-lg bg-gradient-card">
                <CardHeader>
                  <CardTitle>Green Points Earned</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-accent">{item.points}</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Thank you for recycling responsibly!
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Certificate Button for Recycled Items */}
            {item.status === 'recycled' && (
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5" />
                    Certificate Available
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Button 
                    onClick={() => setCertificateDialogOpen(true)}
                    className="w-full bg-gradient-primary"
                  >
                    <Award className="mr-2 h-4 w-4" />
                    View Certificate
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}