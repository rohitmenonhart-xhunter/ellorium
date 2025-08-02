import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Camera, Image, Play, Calendar, Zap } from 'lucide-react';

const QuickActions: React.FC = () => {
  const navigate = useNavigate();

  const actions = [
    { 
      id: 'post', 
      label: 'Create Post', 
      icon: Camera, 
      color: 'from-blue-500 to-blue-600',
      onClick: () => navigate('/create-post')
    },
    { id: 'banner', label: 'Design Banner', icon: Image, color: 'from-purple-500 to-purple-600' },
    { id: 'reel', label: 'Make Reel', icon: Play, color: 'from-green-500 to-green-600' },
    { id: 'campaign', label: 'New Campaign', icon: Calendar, color: 'from-orange-500 to-orange-600' },
    { id: 'automate', label: 'Setup Automation', icon: Zap, color: 'from-[#D40448] to-[#FF1744]' },
  ];

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 border border-gray-800 rounded-xl p-8 shadow-2xl backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">Quick Actions</h3>
        <Plus className="w-5 h-5 text-gray-400 hover:text-[#D40448] transition-colors cursor-pointer" />
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              onClick={action.onClick}
              className="group p-6 bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl hover:border-[#D40448]/50 hover:shadow-lg hover:shadow-[#D40448]/20 transition-all duration-500 hover:scale-105 backdrop-blur-sm"
            >
              <div className={`w-14 h-14 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center mb-4 mx-auto group-hover:shadow-xl group-hover:scale-110 transition-all duration-500`}>
                <Icon className="w-7 h-7 text-white" />
              </div>
              <p className="text-sm font-semibold text-white group-hover:text-gray-200 transition-colors tracking-wide">
                {action.label}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;