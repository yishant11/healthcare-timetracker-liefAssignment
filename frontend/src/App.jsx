import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { ConfigProvider } from "antd"
import { AuthProvider } from "./contexts/AuthContext"
import { LocationProvider } from "./contexts/LocationContext"
import Layout from "./components/Layout"
import ProtectedRoute from "./components/ProtectedRoute"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Dashboard from "./pages/Dashboard"
import ClockInOut from "./pages/ClockInOut"
import Timesheets from "./pages/Timesheets"
import ManageStaff from "./pages/ManageStaff"
import Analytics from "./pages/Analytics"
import Settings from "./pages/Settings"

const App = () => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#1890ff",
          borderRadius: 6,
        },
      }}
    >
      <AuthProvider>
        <LocationProvider>
          <Router>
            <div className="App">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Dashboard />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/clock"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <ClockInOut />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/timesheets"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Timesheets />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/staff"
                  element={
                    <ProtectedRoute requiredRole="manager">
                      <Layout>
                        <ManageStaff />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/analytics"
                  element={
                    <ProtectedRoute requiredRole="manager">
                      <Layout>
                        <Analytics />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Settings />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </div>
          </Router>
        </LocationProvider>
      </AuthProvider>
    </ConfigProvider>
  )
}

export default App
