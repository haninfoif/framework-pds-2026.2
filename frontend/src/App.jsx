import AppRoutes from './routes/AppRoutes';
import { PluginProvider } from './contexts/PluginContext';

function App() {
  return (
    <PluginProvider>
      <AppRoutes />
    </PluginProvider>
  );
}

export default App;
