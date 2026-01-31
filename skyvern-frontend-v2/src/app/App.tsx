import { Providers } from './providers';
import { AppRouter } from './Router';

export const App = () => {
  return (
    <Providers>
      <AppRouter />
    </Providers>
  );
};
