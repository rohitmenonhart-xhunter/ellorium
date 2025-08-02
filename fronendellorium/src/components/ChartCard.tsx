import React from 'react';
import { TrendingUp } from 'lucide-react';

const ChartCard: React.FC = () => {
  const data = [
    { day: 'Mon', value: 65 },
    { day: 'Tue', value: 78 },
    { day: 'Wed', value: 90 },
    { day: 'Thu', value: 75 },
    { day: 'Fri', value: 88 },
    { day: 'Sat', value: 95 },
    { day: 'Sun', value: 82 },
  ];

  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 border border-gray-800 rounded-xl p-6 shadow-2xl backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">Engagement Rate</h3>
          <p className="text-gray-400 text-sm font-medium">Weekly overview</p>
        </div>
        <div className="flex items-center space-x-2 text-green-400">
          <TrendingUp className="w-4 h-4" />
          <span className="text-sm font-bold">+12.5%</span>
        </div>
      </div>
      
      <div className="flex items-end justify-between h-32 space-x-2">
        {data.map((item, index) => (
          <div key={item.day} className="flex flex-col items-center space-y-2 flex-1">
            <div className="w-full bg-gradient-to-t from-gray-800 to-gray-700 rounded-lg overflow-hidden relative h-24 shadow-inner">
              <div
                className="absolute bottom-0 w-full bg-gradient-to-t from-[#D40448] via-[#E91E63] to-[#FF1744] rounded-lg transition-all duration-1000 ease-out shadow-lg"
                style={{ height: `${(item.value / maxValue) * 100}%` }}
              />
            </div>
            <span className="text-xs text-gray-400 font-semibold">{item.day}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChartCard;