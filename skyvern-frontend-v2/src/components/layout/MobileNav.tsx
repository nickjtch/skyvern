import * as React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, History, Plus, Bookmark, Settings } from 'lucide-react';
import { cn } from '@/utils/utils';

const navItems = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/runs', icon: History, label: 'Runs' },
  { to: '/', icon: Plus, label: 'New', primary: true },
  { to: '/saved', icon: Bookmark, label: 'Saved' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export const MobileNav: React.FC = () => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-neutral-200 bg-white pb-safe dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.to === '/'}
            className={cn(
              'flex flex-col items-center gap-1 px-3 py-2',
              item.primary && '-mt-6'
            )}
          >
            {({ isActive }) =>
              item.primary ? (
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg">
                  <item.icon className="h-6 w-6" />
                </div>
              ) : (
                <>
                  <item.icon
                    className={cn(
                      'h-5 w-5',
                      isActive ? 'text-brand-500' : 'text-neutral-400'
                    )}
                  />
                  <span
                    className={cn(
                      'text-xs',
                      isActive
                        ? 'font-medium text-brand-500'
                        : 'text-neutral-500'
                    )}
                  >
                    {item.label}
                  </span>
                </>
              )
            }
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
