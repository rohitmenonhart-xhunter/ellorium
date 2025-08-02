import React from 'react';
import { CheckCircle, Clock, AlertTriangle, Play, Settings } from 'lucide-react';

const ActivityFeed: React.FC = () => {
  const activities = [
    {
      id: 1,
      type: 'success',
      icon: CheckCircle,
      title: 'Reel published successfully',
      description: 'Product showcase reel went live on Instagram',
      time: '2 minutes ago',
      color: 'text-green-400'
    },
    {
      id: 2,
      type: 'pending',
      icon: Clock,
      title: 'Reel creation in progress',
      description: 'AI is generating reel content and effects',
      time: '5 minutes ago',
      color: 'text-yellow-400'
    },
    {
      id: 3,
      type: 'success',
      icon: Play,
      title: 'Reel scheduled successfully',
      description: 'Product showcase reel for tomorrow 9 AM',
      time: '15 minutes ago',
      color: 'text-[#D40448]'
    },
    {
      id: 4,
      type: 'warning',
      icon: AlertTriangle,
      title: 'Campaign needs review',
      description: 'Black Friday campaign requires approval',
      time: '1 hour ago',
      color: 'text-orange-400'
    },
    {
      id: 5,
      type: 'success',
      icon: Settings,
      title: 'Automation setup complete',
      description: 'Reel scheduling automation is now active',
      time: '2 hours ago',
      color: 'text-blue-400'
    }
  ];

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 border border-gray-800 rounded-xl p-6 shadow-2xl backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">Recent Activity</h3>
        <button className="text-[#D40448] hover:text-[#FF1744] text-sm font-semibold transition-colors hover:scale-105 duration-300">
          View All
        </button>
      </div>
      
      <div className="space-y-4">
        {activities.map((activity) => {
          const Icon = activity.icon;
          return (
            <div key={activity.id} className="flex items-start space-x-4 p-4 bg-gradient-to-r from-gray-800/50 to-gray-800/30 rounded-xl hover:from-gray-800/70 hover:to-gray-800/50 transition-all duration-300 hover:scale-[1.02] backdrop-blur-sm">
              <div className={`p-3 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 ${activity.color} shadow-lg`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">{activity.title}</p>
                <p className="text-sm text-gray-400 mt-1 font-medium">{activity.description}</p>
                <p className="text-xs text-gray-500 mt-2 font-medium">{activity.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ActivityFeed;