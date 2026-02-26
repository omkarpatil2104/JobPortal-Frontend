import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { UserPlus, Home, Settings, ChevronRight, Briefcase, Menu, X } from 'lucide-react';
import { Outlet } from 'react-router-dom';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      
      // Auto-collapse sidebar on mobile
      if (mobile) {
        setIsCollapsed(true);
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const menuItems = [
    {
      id: 'job-master',
      label: 'Job Master',
      icon: Briefcase,
      path: '/admin/job'
    },
    {
      id: 'register-user',
      label: 'Registered User Master',
      icon: UserPlus,
      path: '/admin/register-user'
    }
  ];

  const isActive = (path) => location.pathname === path;

  const toggleSidebar = () => {
    if (isMobile) {
      setMobileMenuOpen(!mobileMenuOpen);
    } else {
      setIsCollapsed(!isCollapsed);
    }
  };

  const handleNavigation = (path) => {
    navigate(path);
    if (isMobile) {
      setMobileMenuOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 flex">
      {/* Mobile menu button */}
      <button
        onClick={toggleSidebar}
        className="fixed z-50 p-2 rounded-md bg-slate-800 text-white top-4 left-4 transition-all duration-300 md:hidden"
      >
        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay for mobile */}
      {isMobile && mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white fixed left-0 top-0 z-40
          transition-all duration-300 ease-in-out shadow-2xl
          ${isMobile 
            ? (mobileMenuOpen ? 'w-72 translate-x-0' : '-translate-x-full') 
            : (isCollapsed ? 'w-20' : 'w-72')
          }
        `}
      >
        {/* Header */}
        <div className={`flex items-center ${isCollapsed && !isMobile ? 'justify-center p-4' : 'justify-between p-6'} border-b border-slate-700 relative`}>
          {(!isCollapsed || isMobile) && (
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Home className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Admin Panel
                </h2>
                <p className="text-xs text-slate-400">Project Management</p>
              </div>
            </div>
          )}
          
          {/* Desktop collapse button */}
          {!isMobile && (
            <button 
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-2 rounded-md hover:bg-slate-700 absolute -right-3 top-1/2 transform -translate-y-1/2 bg-slate-800 shadow-lg border border-slate-600"
            >
              <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className={`p-4 ${isCollapsed && !isMobile ? 'space-y-4' : 'space-y-2'}`}>
          {/* Dashboard */}
          <button
            onClick={() => handleNavigation('/admin')}
            className={`
              w-full flex items-center ${isCollapsed && !isMobile ? 'justify-center p-3' : 'justify-between p-4'} 
              rounded-xl transition-all duration-200 group
              ${isActive('/admin') 
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg transform scale-105' 
                : 'hover:bg-slate-700 hover:transform hover:scale-105'
              }
            `}
          >
            <div className={`flex items-center ${isCollapsed && !isMobile ? '' : 'space-x-4'}`}>
              <div className={`
                p-2 rounded-lg transition-colors
                ${isActive('/admin') 
                  ? 'bg-white bg-opacity-20' 
                  : 'bg-slate-600 group-hover:bg-slate-500'
                }
              `}>
                <Home className="w-5 h-5" />
              </div>
              {(!isCollapsed || isMobile) && <span className="font-medium">Dashboard</span>}
            </div>
            {(!isCollapsed || isMobile) && (
              <ChevronRight className={`
                w-4 h-4 transition-transform duration-200
                ${isActive('/admin') ? 'rotate-90' : 'group-hover:rotate-90'}
              `} />
            )}
          </button>

          {/* Menu Items */}
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigation(item.path)}
                className={`
                  w-full flex items-center ${isCollapsed && !isMobile ? 'justify-center p-3' : 'justify-between p-4'} 
                  rounded-xl transition-all duration-200 group
                  ${isActive(item.path) 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg transform scale-105' 
                    : 'hover:bg-slate-700 hover:transform hover:scale-105'
                  }
                `}
              >
                <div className={`flex items-center ${isCollapsed && !isMobile ? '' : 'space-x-4'}`}>
                  <div className={`
                    p-2 rounded-lg transition-colors
                    ${isActive(item.path) 
                      ? 'bg-white bg-opacity-20' 
                      : 'bg-slate-600 group-hover:bg-slate-500'
                    }
                  `}>
                    <Icon className="w-5 h-5" />
                  </div>
                  {(!isCollapsed || isMobile) && <span className="font-medium">{item.label}</span>}
                </div>
                {(!isCollapsed || isMobile) && (
                  <ChevronRight className={`
                    w-4 h-4 transition-transform duration-200
                    ${isActive(item.path) ? 'rotate-90' : 'group-hover:rotate-90'}
                  `} />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        {(!isCollapsed || isMobile) && (
          <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-slate-700">
            <div className="flex items-center space-x-3 p-3 rounded-lg bg-slate-800">
              <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                <Settings className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Admin User</p>
                <p className="text-xs text-slate-400">admin@example.com</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div 
        className={`flex-1 transition-all duration-300 ${
          isMobile ? 'ml-0' : (isCollapsed ? 'ml-20' : 'ml-72')
        }`}
      >
        <Outlet />
      </div>
    </div>
  );
};

export default Sidebar;