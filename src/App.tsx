import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Dashboard } from "./screens/Dashboard/Dashboard";
import { Login } from "./screens/Login/Login";
import { Signup } from "./screens/Signup/Signup";
import { Trends } from "./screens/Trends/Trends";
import { ActiveAlerts } from "./screens/ActiveAlerts/ActiveAlerts";
import { HistoricalAlerts } from "./screens/HistoricalAlerts/HistoricalAlerts";
import { Configurations } from "./screens/Configurations/Configurations";
import { Parameters } from "./screens/Parameters/Parameters";
import { Analysis } from "./screens/Analysis/Analysis";
import { useAuthStore } from "./store/authStore";


const ProtectedRoute = ({ children }: { children: JSX.Element }): JSX.Element | null => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/login" />;
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex flex-col min-h-screen">
      {children}
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/trends"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard>
                  <Trends />
                </Dashboard>
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/active-alert"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard>
                  <ActiveAlerts />
                </Dashboard>
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/historical-alert"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard>
                  <HistoricalAlerts />
                </Dashboard>
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/configurations"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard>
                  <Configurations />
                </Dashboard>
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/parameters"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard>
                  <Parameters />
                </Dashboard>
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/analysis"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard>
                  <Analysis />
                </Dashboard>
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
};

export default App;