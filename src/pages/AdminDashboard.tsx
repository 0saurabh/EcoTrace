import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useStore } from '@/store/useStore';
import { StatusBadge } from '@/components/StatusBadge';
import { ItemStatus } from '@/types';
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Package, TrendingUp, Weight, Users, Filter } from 'lucide-react';

const COLORS = {
  registered: '#93C5FD',
  received: '#FDE047',
  processing: '#FCD34D',
  recycled: '#22C55E',
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { session, items, getStatistics } = useStore();
  const [filterStatus, setFilterStatus] = useState<ItemStatus | 'all'>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filteredItems, setFilteredItems] = useState(items);

  useEffect(() => {
    if (!session || session.role !== 'admin') {
      navigate('/login');
      return;
    }
  }, [session, navigate]);

  useEffect(() => {
    let filtered = items;
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(item => item.status === filterStatus);
    }
    
    if (filterType !== 'all') {
      filtered = filtered.filter(item => item.deviceType === filterType);
    }
    
    setFilteredItems(filtered);
  }, [items, filterStatus, filterType]);

  const stats = getStatistics();
  
  // Prepare data for charts
  const statusData = Object.entries(stats.itemsByStatus).map(([status, count]) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1),
    value: count,
    status: status as ItemStatus,
  }));

  const categoryData = Object.entries(stats.itemsByCategory).map(([category, count]) => ({
    name: category.charAt(0).toUpperCase() + category.slice(1),
    count,
  }));

  // Generate timeline data (mock for demo)
  const timelineData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return {
      date: date.toLocaleDateString('en-US', { weekday: 'short' }),
      recycled: Math.floor(Math.random() * 10) + 1,
      weight: (Math.random() * 15 + 5).toFixed(1),
    };
  });

  const deviceTypes = ['all', ...new Set(items.map(item => item.deviceType).filter(type => type && type.trim() !== ''))];

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">System-wide analytics and monitoring</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Total Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.totalItems}</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Weight className="h-5 w-5 text-accent" />
                Total Weight
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stats.totalWeight.toFixed(1)} kg</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-status-recycled" />
                Recycled
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-status-recycled">
                {stats.itemsByStatus.recycled}
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5 text-status-processing" />
                Processing
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-status-processing">
                {stats.itemsByStatus.processing}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Pie Chart */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Items by Status</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.status]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Bar Chart */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Items by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Line Chart */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Recycling Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="recycled" 
                    stroke="hsl(var(--primary))" 
                    name="Items"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="weight" 
                    stroke="hsl(var(--accent))" 
                    name="Weight (kg)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Items Table with Filters */}
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>All Items</CardTitle>
                <CardDescription>Complete list of registered items</CardDescription>
              </div>
              <div className="flex gap-2">
                <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as ItemStatus | 'all')}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="registered">Registered</SelectItem>
                    <SelectItem value="received">Received</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="recycled">Recycled</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {deviceTypes.map(type => (
                      <SelectItem key={type} value={type}>
                        {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredItems.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">QR Code</th>
                      <th className="text-left py-3 px-4">Device</th>
                      <th className="text-left py-3 px-4">Type</th>
                      <th className="text-left py-3 px-4">Owner</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-left py-3 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.slice(0, 10).map((item) => (
                      <tr 
                        key={item.id} 
                        className="border-b hover:bg-muted/50 cursor-pointer"
                        onClick={() => navigate(`/item/${item.id}`)}
                      >
                        <td className="py-3 px-4">
                          <span className="font-mono text-sm">{item.qrCode}</span>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium">{item.deviceName}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm">{item.deviceType}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm">{item.ownerEmail}</p>
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredItems.length > 10 && (
                  <p className="text-center text-sm text-muted-foreground mt-4">
                    Showing 10 of {filteredItems.length} items
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <Filter className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No items found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your filters
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}