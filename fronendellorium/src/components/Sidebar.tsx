import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, 
  BarChart3, 
  Camera, 
  Image, 
  Calendar, 
  Users, 
  Settings, 
  Zap,
  Play,
  FileText
} from 'lucide-react';

interface SidebarProps {
  activeItem: string;
  onItemClick: (item: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeItem, onItemClick }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/dashboard' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
    { id: 'campaigns', label: 'Campaigns', icon: Calendar, path: '/campaigns' },
    { id: 'content', label: 'Content Hub', icon: FileText, path: '/content' },
    { id: 'reels', label: 'Reel Creator', icon: Play, path: '/reels' },
    { id: 'banners', label: 'Banner Studio', icon: Image, path: '/banners' },
    { id: 'posts', label: 'Post Automation', icon: Camera, path: '/posts' },
    { id: 'audience', label: 'Audience', icon: Users, path: '/audience' },
    { id: 'automation', label: 'Automation', icon: Zap, path: '/automation' },
    { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
  ];

  const handleItemClick = (item: any) => {
    onItemClick(item.id);
    navigate(item.path);
  };

  const isActivePath = (path: string) => {
    return location.pathname === path || (path === '/dashboard' && location.pathname === '/');
  };

  return (
    <div className="w-64 bg-black border-r border-gray-800 h-full">
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#D40448] to-[#FF1744] rounded-lg flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">Ellorium</h1>
            <p className="text-gray-400 text-sm font-medium">Marketing AI</p>
          </div>
        </div>
      </div>
      
      <nav className="mt-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = isActivePath(item.path);
          
          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item)}
              className={`w-full flex items-center space-x-3 px-6 py-3 text-left transition-all duration-200 ${
                isActive 
                  ? 'bg-gradient-to-r from-[#D40448]/20 to-transparent border-r-2 border-[#D40448] text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-900/50'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-[#D40448]' : ''}`} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;