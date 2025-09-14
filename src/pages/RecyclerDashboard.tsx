import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useStore } from '@/store/useStore';
import { StatusBadge } from '@/components/StatusBadge';
import { toast } from '@/hooks/use-toast';
import { Search, Package, CheckCircle, Clock, AlertCircle, QrCode } from 'lucide-react';

export default function RecyclerDashboard() {
  const navigate = useNavigate();
  const { session, items, getItemById } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredItems, setFilteredItems] = useState(items);

  useEffect(() => {
    if (!session || session.role !== 'recycler') {
      navigate('/login');
      return;
    }
  }, [session, navigate]);

  useEffect(() => {
    // Filter items that are not yet recycled
    const nonRecycledItems = items.filter(item => item.status !== 'recycled');
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      setFilteredItems(
        nonRecycledItems.filter(item => 
          item.qrCode.toLowerCase().includes(query) ||
          item.id.toLowerCase().includes(query) ||
          item.deviceName.toLowerCase().includes(query) ||
          item.deviceType.toLowerCase().includes(query)
        )
      );
    } else {
      setFilteredItems(nonRecycledItems);
    }
  }, [items, searchQuery]);

  const handleSearch = () => {
    const item = items.find(i => 
      i.qrCode.toLowerCase() === searchQuery.toLowerCase() ||
      i.id === searchQuery
    );
    
    if (item) {
      navigate(`/item/${item.id}`);
    } else {
      toast({
        title: "Item Not Found",
        description: "No item found with that QR code or ID",
        variant: "destructive",
      });
    }
  };

  const stats = {
    pending: filteredItems.filter(i => i.status === 'registered').length,
    received: filteredItems.filter(i => i.status === 'received').length,
    processing: filteredItems.filter(i => i.status === 'processing').length,
    total: filteredItems.length,
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Recycler Dashboard</h1>
          <p className="text-muted-foreground">Manage and process e-waste items</p>
        </div>

        {/* Search Bar */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle>Quick Search</CardTitle>
            <CardDescription>Search by QR Code or Item ID</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <QrCode className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Enter QR Code or Item ID..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <Button onClick={handleSearch} className="bg-gradient-primary">
                <Search className="mr-2 h-4 w-4" />
                Search
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-5 w-5 text-muted-foreground" />
                Total Pending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-status-registered" />
                Registered
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stats.pending}</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-status-received" />
                Received
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stats.received}</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-5 w-5 text-status-processing" />
                Processing
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stats.processing}</p>
            </CardContent>
          </Card>
        </div>

        {/* Items Table */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Pending Items</CardTitle>
            <CardDescription>
              Items that need to be processed
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredItems.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Item ID</th>
                      <th className="text-left py-3 px-4">Device</th>
                      <th className="text-left py-3 px-4">Owner</th>
                      <th className="text-left py-3 px-4">Location</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-left py-3 px-4">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => (
                      <tr key={item.id} className="border-b hover:bg-muted/50">
                        <td className="py-3 px-4">
                          <span className="font-mono text-sm">{item.qrCode}</span>
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium">{item.deviceName}</p>
                            <p className="text-sm text-muted-foreground">{item.deviceType}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm">{item.ownerEmail}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm">{item.location}</p>
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="py-3 px-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/item/${item.id}`)}
                          >
                            View Details
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No pending items</h3>
                <p className="text-muted-foreground">
                  All items have been processed successfully
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}