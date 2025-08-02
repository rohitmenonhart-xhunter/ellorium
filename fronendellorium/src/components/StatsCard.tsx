import React from 'react';
import { DivideIcon as LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  changeType: 'increase' | 'decrease';
  icon: LucideIcon;
}

const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  change, 
  changeType, 
  icon: Icon 
}) => {
  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 border border-gray-800 rounded-xl p-6 hover:border-[#D40448]/60 hover:shadow-lg hover:shadow-[#D40448]/10 transition-all duration-500 group backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-400 text-sm font-semibold tracking-wide">{title}</p>
          <p className="text-3xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent mt-2">{value}</p>
          <div className="flex items-center mt-2">
            <span className={`text-sm font-medium ${
              changeType === 'increase' ? 'text-green-400' : 'text-red-400'
            }`}>
              {changeType === 'increase' ? '+' : '-'}{change}
            </span>
            <span className="text-gray-500 text-sm ml-1 font-medium">vs last month</span>
          </div>
        </div>
        <div className="w-14 h-14 bg-gradient-to-br from-[#D40448]/20 to-[#FF1744]/10 rounded-xl flex items-center justify-center group-hover:from-[#D40448]/40 group-hover:to-[#FF1744]/30 group-hover:scale-110 transition-all duration-500 shadow-lg">
          <Icon className="w-7 h-7 text-[#D40448] group-hover:text-[#FF1744] transition-colors duration-300" />
        </div>
      </div>
    </div>
  );
};

export default StatsCard;