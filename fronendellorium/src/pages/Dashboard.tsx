import React from 'react';
import StatsCard from '../components/StatsCard';
import QuickActions from '../components/QuickActions';
import ActivityFeed from '../components/ActivityFeed';
import ChartCard from '../components/ChartCard';
import { 
  Users, 
  Eye, 
  Heart, 
  Share, 
  TrendingUp, 
  Calendar 
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const stats = [
    {
      title: 'Total Followers',
      value: '127.3K',
      change: '12.5%',
      changeType: 'increase' as const,
      icon: Users
    },
    {
      title: 'Content Views',
      value: '2.4M',
      change: '8.2%',
      changeType: 'increase' as const,
      icon: Eye
    },
    {
      title: 'Engagement Rate',
      value: '4.7%',
      change: '2.1%',
      changeType: 'increase' as const,
      icon: Heart
    },
    {
      title: 'Shares',
      value: '18.9K',
      change: '5.3%',
      changeType: 'decrease' as const,
      icon: Share
    },
    {
      title: 'Campaign ROI',
      value: '312%',
      change: '24.7%',
      changeType: 'increase' as const,
      icon: TrendingUp
    },
    {
      title: 'Active Campaigns',
      value: '24',
      change: '3.1%',
      changeType: 'increase' as const,
      icon: Calendar
    }
  ];

  return (
    <>
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
        {stats.map((stat, index) => (
          <StatsCard
            key={index}
            title={stat.title}
            value={stat.value}
            change={stat.change}
            changeType={stat.changeType}
            icon={stat.icon}
          />
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <QuickActions />
      </div>

      {/* Chart and Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard />
        <ActivityFeed />
      </div>

      {/* Campaign Status */}
      <div className="mt-8 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 border border-gray-800 rounded-xl p-8 shadow-2xl backdrop-blur-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">Active Campaigns</h3>
          <button className="bg-gradient-to-r from-[#D40448] to-[#FF1744] text-white px-6 py-3 rounded-xl font-semibold hover:shadow-xl hover:shadow-[#D40448]/30 hover:scale-105 transition-all duration-500 tracking-wide">
            Create Campaign
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: 'Summer Sale 2024', status: 'Active', posts: 12, reach: '45.2K' },
            { name: 'Product Launch', status: 'Scheduled', posts: 8, reach: '32.1K' },
            { name: 'Brand Awareness', status: 'Draft', posts: 15, reach: '67.8K' }
          ].map((campaign, index) => (
            <div key={index} className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-6 hover:border-[#D40448]/60 hover:shadow-lg hover:shadow-[#D40448]/20 hover:scale-[1.02] transition-all duration-500 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-white text-lg">{campaign.name}</h4>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  campaign.status === 'Active' 
                    ? 'bg-green-500/20 text-green-400 font-semibold' 
                    : campaign.status === 'Scheduled'
                    ? 'bg-yellow-500/20 text-yellow-400 font-semibold'
                    : 'bg-gray-500/20 text-gray-400 font-semibold'
                }`}>
                  {campaign.status}
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400 font-medium">Posts:</span>
                  <span className="text-white font-semibold">{campaign.posts}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400 font-medium">Reach:</span>
                  <span className="text-white font-semibold">{campaign.reach}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default Dashboard; 