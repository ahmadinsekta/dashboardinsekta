import { Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import "./App.css";

// components
import AdminLayout from "./layouts/AdminLayout";
import PrivateRoute from "./components/PrivateRoute";
import PageLoader from "./components/PageLoader";

// pages
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import AdminCharts from "./pages/admin/Charts";
import NotFound from "./pages/NotFound";
import UserProfile from "./pages/UserProfile";
import ClientDashboard from "./pages/client/Dashboard";
import AdminDashboard from "./pages/admin/Dashboard";
import UserManagement from "./pages/admin/UserManagement";
import FeatureManagement from "./pages/admin/FeatureManagement";
import FolderView from "./pages/client/FolderView";
import TeamManagement from "./pages/admin/TeamManagement";
import TimInsekta from "./pages/client/TimInsekta";
import BannerManagement from "./pages/admin/BannerManagement";
import ClientLayout from "./pages/client/ClientLayout";
import ChannelManagement from "./pages/admin/ChannelManagement";
import KanalInsekta from "./pages/client/KanalInsekta";
import ResetPassword from "./pages/ResetPassword";
// import TrendHama from "./pages/client/TrendHama";

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        reverseOrder={false}
        containerStyle={{ zIndex: 99999 }}
        toastOptions={{
          duration: 3000,
        }}
      />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* PUBLIC */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/" element={<Login />} />

          {/* --- ADMIN ROUTES --- */}
          <Route element={<PrivateRoute allowedRoles={["admin"]} />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/features" element={<FeatureManagement />} />
              <Route path="/admin/charts" element={<AdminCharts />} />
              <Route path="/admin/profile" element={<UserProfile />} />
              <Route path="/admin/teams" element={<TeamManagement />} />
              <Route path="/admin/banners" element={<BannerManagement />} />
              <Route path="/admin/channels" element={<ChannelManagement />} />
            </Route>
          </Route>

          {/* --- CLIENT ROUTES --- */}
          <Route element={<PrivateRoute allowedRoles={["client"]} />}>
            <Route
              path="/dashboard"
              element={
                <ClientLayout>
                  <ClientDashboard />
                </ClientLayout>
              }
            />

            {/* <Route
              path="/laporan-insekta"
              element={
                <ClientLayout>
                  <TrendHama />
                </ClientLayout>
              }
            /> */}

            <Route
              path="/kanal-insekta"
              element={
                <ClientLayout>
                  <KanalInsekta />
                </ClientLayout>
              }
            />

            <Route
              path="/tim-insekta"
              element={
                <ClientLayout>
                  <TimInsekta />
                </ClientLayout>
              }
            />

            <Route
              path="/dashboard/folder/:id"
              element={
                <ClientLayout>
                  <FolderView />
                </ClientLayout>
              }
            />

            <Route
              path="/profile"
              element={
                <ClientLayout>
                  <UserProfile />
                </ClientLayout>
              }
            />
          </Route>

          {/* --- 404 PAGE --- */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
