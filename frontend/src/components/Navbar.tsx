import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  const { pathname } = useLocation();
  const isActive =
    to === '/dashboard'
      ? pathname === '/dashboard'
      : pathname.startsWith(to);

  return (
    <Link
      to={to}
      className={`text-sm font-medium transition-colors ${
        isActive
          ? 'text-indigo-600 border-b-2 border-indigo-600 pb-0.5'
          : 'text-gray-600 hover:text-gray-900'
      }`}
    >
      {children}
    </Link>
  );
}

function MobileNavLink({
  to,
  children,
  onClick,
}: {
  to: string;
  children: React.ReactNode;
  onClick: () => void;
}) {
  const { pathname } = useLocation();
  const isActive =
    to === '/dashboard'
      ? pathname === '/dashboard'
      : pathname.startsWith(to);

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`block px-3 py-2 rounded-md text-sm font-medium ${
        isActive
          ? 'bg-indigo-50 text-indigo-600'
          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
      }`}
    >
      {children}
    </Link>
  );
}

export default function Navbar() {
  const { user, logout, isAgent } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="text-xl font-bold text-indigo-600">
            ThePropertist
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <NavLink to="/listings">Listings</NavLink>

            {isAgent && (
              <>
                <NavLink to="/dashboard">Dashboard</NavLink>
                <NavLink to="/dashboard/enquiries">Enquiries</NavLink>
              </>
            )}

            {user ? (
              <div className="flex items-center gap-3 ml-2">
                <span className="text-sm text-gray-500">
                  {user.name} ({user.role})
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 ml-2">
                <Link
                  to="/login"
                  className="text-sm px-3 py-1.5 text-indigo-600 hover:text-indigo-800"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="text-sm px-3 py-1.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white">
          <div className="px-4 py-3 space-y-1">
            <MobileNavLink to="/listings" onClick={closeMobile}>
              Listings
            </MobileNavLink>

            {isAgent && (
              <>
                <MobileNavLink to="/dashboard" onClick={closeMobile}>
                  Dashboard
                </MobileNavLink>
                <MobileNavLink to="/dashboard/enquiries" onClick={closeMobile}>
                  Enquiries
                </MobileNavLink>
              </>
            )}
          </div>

          <div className="border-t border-gray-100 px-4 py-3">
            {user ? (
              <div className="space-y-2">
                <p className="text-sm text-gray-500 px-3">
                  {user.name} ({user.role})
                </p>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                <MobileNavLink to="/login" onClick={closeMobile}>
                  Login
                </MobileNavLink>
                <MobileNavLink to="/register" onClick={closeMobile}>
                  Register
                </MobileNavLink>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
