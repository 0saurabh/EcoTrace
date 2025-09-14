import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useStore } from '@/store/useStore';
import { StatusBadge } from '@/components/StatusBadge';
import { toast } from '@/hooks/use-toast';
import { QRCodeSVG } from 'qrcode.react';
import { Plus, QrCode, Award, Package, MapPin, Camera, Smartphone, Laptop, Tablet, Monitor, Headphones } from 'lucide-react';

const deviceIcons = {
  phone: Smartphone,
  laptop: Laptop,
  tablet: Tablet,
  monitor: Monitor,
  headphones: Headphones,
  other: Package,
};

export default function CitizenDashboard() {
  const navigate = useNavigate();
  const { session, getUserItems, addItem } = useStore();
  const [items, setItems] = useState<ReturnType<typeof getUserItems>>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    deviceType: '',
    deviceName: '',
    condition: '',
    location: '',
    photo: '',
  });

  useEffect(() => {
    if (!session || session.role !== 'citizen') {
      navigate('/login');
      return;
    }
    setItems(getUserItems(session.userId));
  }, [session, navigate, getUserItems]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!session) return;

    const qrCode = `EW-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`.toUpperCase();
    
    addItem({
      ownerId: session.userId,
      ownerEmail: session.email,
      deviceType: formData.deviceType,
      deviceName: formData.deviceName,
      condition: formData.condition,
      location: formData.location,
      photo: formData.photo,
      status: 'registered',
      qrCode,
      points: 0,
    });

    toast({
      title: "Item Registered Successfully",
      description: `Your ${formData.deviceName} has been registered for recycling`,
    });

    setItems(getUserItems(session.userId));
    setFormData({
      deviceType: '',
      deviceName: '',
      condition: '',
      location: '',
      photo: '',
    });
    setDialogOpen(false);
  };

  const totalPoints = items.reduce((sum, item) => sum + (item.points || 0), 0);

  const getIcon = (type: string) => {
    const Icon = deviceIcons[type as keyof typeof deviceIcons] || deviceIcons.other;
    return <Icon className="h-5 w-5" />;
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Citizen Dashboard</h1>
          <p className="text-muted-foreground">Register and track your e-waste items</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Total Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{items.length}</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Award className="h-5 w-5 text-accent" />
                Green Points
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-accent">{totalPoints}</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Impact</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                You've prevented <span className="font-bold text-primary">{items.filter(i => i.status === 'recycled').length * 2.5}kg</span> of e-waste
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Add Item Button */}
        <div className="mb-6">
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-primary shadow-lg">
                <Plus className="mr-2 h-4 w-4" />
                Register New Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Register E-Waste Item</DialogTitle>
                <DialogDescription>
                  Add details about the electronic item you want to recycle
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="deviceType">Device Type</Label>
                  <Select
                    value={formData.deviceType}
                    onValueChange={(value) => setFormData({ ...formData, deviceType: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select device type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="phone">Smartphone</SelectItem>
                      <SelectItem value="laptop">Laptop</SelectItem>
                      <SelectItem value="tablet">Tablet</SelectItem>
                      <SelectItem value="monitor">Monitor</SelectItem>
                      <SelectItem value="headphones">Headphones</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deviceName">Device Name</Label>
                  <Input
                    id="deviceName"
                    placeholder="e.g., iPhone 12, Dell Laptop"
                    value={formData.deviceName}
                    onChange={(e) => setFormData({ ...formData, deviceName: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="condition">Condition</Label>
                  <Select
                    value={formData.condition}
                    onValueChange={(value) => setFormData({ ...formData, condition: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select condition" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="working">Working</SelectItem>
                      <SelectItem value="broken">Broken</SelectItem>
                      <SelectItem value="partial">Partially Working</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="location"
                      placeholder="e.g., New York, NY"
                      className="pl-10"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="photo">Photo URL (Optional)</Label>
                  <div className="relative">
                    <Camera className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="photo"
                      type="url"
                      placeholder="https://example.com/photo.jpg"
                      className="pl-10"
                      value={formData.photo}
                      onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full bg-gradient-primary">
                  Register Item
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <Card
              key={item.id}
              className="shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
              onClick={() => navigate(`/item/${item.id}`)}
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    {getIcon(item.deviceType)}
                    <CardTitle className="text-lg">{item.deviceName}</CardTitle>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <CardDescription className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {item.location}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-end">
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground mb-1">
                      Condition: {item.condition}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Registered: {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                    {item.points > 0 && (
                      <div className="flex items-center gap-1 mt-2">
                        <Award className="h-4 w-4 text-accent" />
                        <span className="text-sm font-medium text-accent">
                          +{item.points} points
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-2 bg-muted rounded">
           <QRCodeSVG value="/certificate.png" size={128} />

                </div>


                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {items.length === 0 && (
          <Card className="shadow-lg">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No items registered yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Start by registering your first e-waste item for recycling
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}