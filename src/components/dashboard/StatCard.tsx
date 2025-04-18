import React from 'react';
import Card from '../ui/Card';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  change?: {
    value: number;
    type: 'increase' | 'decrease' | 'neutral';
  };
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, change, className = '' }) => {
  const getChangeColor = () => {
    if (!change) return 'text-gray-500';
    switch (change.type) {
      case 'increase':
        return 'text-green-600';
      case 'decrease':
        return 'text-red-600';
      case 'neutral':
        return 'text-gray-500';
      default:
        return 'text-gray-500';
    }
  };

  const getChangeIcon = () => {
    if (!change) return null;
    if (change.type === 'increase') {
      return (
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 15l7-7 7 7"
          />
        </svg>
      );
    } else if (change.type === 'decrease') {
      return (
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      );
    }
    return null;
  };

  return (
    <Card className={`h-full ${className}`}>
      <div className="flex items-center">
        <div className="flex-shrink-0 p-3 rounded-lg bg-blue-100 text-blue-600">
          {icon}
        </div>
        <div className="ml-4">
          <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          <div className="mt-1">
            <p className="text-2xl font-semibold text-gray-900">{value}</p>
          </div>
          {change && (
            <div className={`mt-1 flex items-center text-sm ${getChangeColor()}`}>
              {getChangeIcon()}
              <span className="ml-1">
                {change.value}% {change.type === 'increase' ? 'more' : change.type === 'decrease' ? 'less' : ''}
              </span>
              <span className="ml-1 text-gray-500">vs last month</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default StatCard;