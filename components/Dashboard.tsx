
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { UserStats, Badge } from '../types';

interface DashboardProps {
  stats: UserStats;
  badges: Badge[];
}

const Dashboard: React.FC<DashboardProps> = ({ stats, badges }) => {
  const data = [
    { name: '已學單元', value: stats.completedLessons.length, color: '#4ade80' },
    { name: '測驗次數', value: stats.quizzesTaken, color: '#60a5fa' },
    { name: '答對題數', value: stats.correctAnswers, color: '#facc15' },
    { name: '獲得勳章', value: badges.filter(b => b.unlocked).length, color: '#f87171' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {data.map((item) => (
          <div key={item.name} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 text-center">
            <p className="text-xs text-gray-500 font-bold mb-1">{item.name}</p>
            <p className="text-2xl font-bold" style={{ color: item.color }}>{item.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center">
          <i className="fas fa-chart-line mr-2 text-blue-500"></i>
          學習進度統計
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip 
                cursor={{fill: 'transparent'}}
                contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center">
          <i className="fas fa-medal mr-2 text-yellow-500"></i>
          勳章牆
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {badges.map((badge) => (
            <div 
              key={badge.id} 
              className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center text-center ${
                badge.unlocked 
                ? 'border-yellow-300 bg-yellow-50' 
                : 'border-gray-100 bg-gray-50 opacity-40 grayscale'
              }`}
            >
              <span className="text-4xl mb-2">{badge.icon}</span>
              <p className="text-sm font-bold text-gray-700">{badge.name}</p>
              <p className="text-[10px] text-gray-500 mt-1 leading-tight">{badge.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
