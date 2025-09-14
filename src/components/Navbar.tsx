import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useStore } from '@/store/useStore';
import { Recycle, LogOut, User, LayoutDashboard, Info } from 'lucide-react';

export function Navbar() {
  const navigate = useNavigate();
  const { session, logout } = useStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!session) return '/login';
    switch (session.role) {
      case 'citizen':
        return '/citizen-dashboard';
      case 'recycler':
        return '/recycler-dashboard';
      case 'admin':
        return '/admin-dashboard';
      default:
        return '/';
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center space-x-2">
          <Recycle className="h-6 w-6 text-primary" />
          <span className="font-bold text-2xl bg-gradient-primary bg-clip-text text-transparent text-size5">
            EcoTrace
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/about">
            <Button variant="ghost" size="sm" className="gap-2">
              <Info className="h-4 w-4" />
              Impact
            </Button>
          </Link>

          {session ? (
            <>
              <Link to={getDashboardLink()}>
                <Button variant="ghost" size="sm" className="gap-2">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-muted">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{session.email}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                  {session.role}
                </span>
              </div>
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </>
          ) : (
            <Link to="/login">
              <Button size="sm" className="bg-gradient-primary">
                Login
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}