import * as React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, History, Bookmark, Settings, Zap } from 'lucide-react';
import { cn } from '@/utils/utils';

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/runs', icon: History, label: 'Runs' },
  { to: '/saved', icon: Bookmark, label: 'Saved' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export const Nav: React.FC = () => {
  return (
    <nav className="fixed left-0 top-0 z-40 flex h-screen w-20 flex-col items-center border-r border-neutral-200 bg-white py-6 dark:border-neutral-800 dark:bg-neutral-900">
      {/* Logo */}
      <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500">
        <Zap className="h-6 w-6 text-white" />
      </div>

      {/* Nav Items */}
      <div className="flex flex-1 flex-col gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex h-12 w-12 items-center justify-center rounded-xl transition-colors',
                isActive
                  ? 'bg-brand-100 text-brand-600 dark:bg-brand-900 dark:text-brand-400'
                  : 'text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              )
            }
          >
            <item.icon className="h-5 w-5" />
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
