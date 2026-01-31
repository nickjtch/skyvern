import * as React from 'react';
import { Outlet } from 'react-router-dom';
import { Nav } from './Nav';
import { MobileNav } from './MobileNav';
import { useMediaQuery } from '@/hooks/useMediaQuery';

export const Shell: React.FC = () => {
  const isMobile = useMediaQuery('(max-width: 768px)');

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      {!isMobile && <Nav />}

      <main className={!isMobile ? 'pl-20' : 'pb-20'}>
        <Outlet />
      </main>

      {isMobile && <MobileNav />}
    </div>
  );
};
