import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Leaf, Zap, Award, Globe, Recycle, TrendingUp, Users, Target } from 'lucide-react';

const impactStats = [
  {
    icon: Leaf,
    value: "250 kg",
    label: "CO₂ Saved",
    description: "Per laptop recycled",
  },
  {
    icon: Zap,
    value: "1.2 tonnes",
    label: "Waste Prevented",
    description: "Per 10 devices",
  },
  {
    icon: Globe,
    value: "95%",
    label: "Materials Recovered",
    description: "From proper recycling",
  },
  {
    icon: Users,
    value: "10,000+",
    label: "Active Users",
    description: "Contributing to sustainability",
  },
];

const materials = [
  { name: "Gold", recovery: "99%", use: "Circuit boards" },
  { name: "Silver", recovery: "98%", use: "Connectors" },
  { name: "Copper", recovery: "95%", use: "Wiring" },
  { name: "Aluminum", recovery: "92%", use: "Casings" },
  { name: "Rare Earth", recovery: "85%", use: "Magnets & displays" },
];

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <Recycle className="h-16 w-16 text-primary" />
          </div>
          <h1 className="text-4xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent">
            Environmental Impact
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Every device recycled makes a difference. Join us in creating a sustainable future 
            by properly recycling electronic waste.
          </p>
        </div>

        {/* Impact Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {impactStats.map((stat, index) => (
            <Card key={index} className="shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader className="pb-3">
                <stat.icon className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-2xl">{stat.value}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-semibold mb-1">{stat.label}</p>
                <p className="text-sm text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Why It Matters */}
        <Card className="mb-12 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Target className="h-6 w-6 text-primary" />
              Why E-Waste Recycling Matters
            </CardTitle>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Environmental Benefits</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Prevents toxic materials from entering landfills</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Reduces mining for new raw materials</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Decreases greenhouse gas emissions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Conserves natural resources</span>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-3">Economic Impact</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="text-accent">•</span>
                    <span>Creates green jobs in recycling industry</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent">•</span>
                    <span>Recovers valuable materials worth billions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent">•</span>
                    <span>Reduces manufacturing costs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent">•</span>
                    <span>Supports circular economy</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Materials Recovery */}
        <Card className="mb-12 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl">Materials We Recover</CardTitle>
            <CardDescription>
              Valuable materials extracted from your old electronics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {materials.map((material, index) => (
                <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex-1">
                    <p className="font-semibold">{material.name}</p>
                    <p className="text-sm text-muted-foreground">{material.use}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="bg-gradient-primary text-primary-foreground border-0">
                      {material.recovery} Recovery Rate
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Gamification */}
        <Card className="shadow-xl bg-gradient-card">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Award className="h-6 w-6 text-accent" />
              Top Recyclers of the Week
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-background/80">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground font-bold">
                    1
                  </div>
                  <div>
                    <p className="font-semibold">citizen@demo.com</p>
                    <p className="text-sm text-muted-foreground">15 items recycled</p>
                  </div>
                </div>
                <Badge className="bg-accent text-accent-foreground">
                  <TrendingUp className="mr-1 h-3 w-3" />
                  350 points
                </Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-background/60">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center font-bold">
                    2
                  </div>
                  <div>
                    <p className="font-semibold">john.doe@example.com</p>
                    <p className="text-sm text-muted-foreground">12 items recycled</p>
                  </div>
                </div>
                <Badge variant="outline">280 points</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-background/40">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center font-bold">
                    3
                  </div>
                  <div>
                    <p className="font-semibold">sarah.smith@example.com</p>
                    <p className="text-sm text-muted-foreground">10 items recycled</p>
                  </div>
                </div>
                <Badge variant="outline">250 points</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <div className="text-center mt-12">
          <h2 className="text-2xl font-bold mb-4">Join the Movement</h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Every electronic device contains valuable materials that can be recovered and reused. 
            Start recycling today and be part of the solution to the global e-waste crisis.
          </p>
          <div className="flex justify-center gap-4">
            <Badge variant="outline" className="px-4 py-2">
              <Globe className="mr-2 h-4 w-4" />
              Global Impact
            </Badge>
            <Badge variant="outline" className="px-4 py-2">
              <Leaf className="mr-2 h-4 w-4" />
              Eco-Friendly
            </Badge>
            <Badge variant="outline" className="px-4 py-2">
              <Award className="mr-2 h-4 w-4" />
              Earn Rewards
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}