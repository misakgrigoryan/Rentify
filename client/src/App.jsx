import { lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout.jsx";
const Home = lazy(() => import("./pages/Home.jsx"));
const Products = lazy(() => import("./pages/Products.jsx"));
const ProductDetails = lazy(() => import("./pages/ProductDetails.jsx"));
const OwnerProfile = lazy(() => import("./pages/OwnerProfile.jsx"));
const Privacy = lazy(() => import("./pages/Privacy.jsx"));
const Terms = lazy(() => import("./pages/Terms.jsx"));
const Refund = lazy(() => import("./pages/Refund.jsx"));
const Cookies = lazy(() => import("./pages/Cookies.jsx"));
const DataRequest = lazy(() => import("./pages/DataRequest.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("./pages/ResetPassword.jsx"));
const AddListing = lazy(() => import("./pages/AddListing.jsx"));
const ReviewPage = lazy(() => import("./pages/ReviewPage.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const Favorites = lazy(() => import("./pages/Favorites.jsx"));
const Admin = lazy(() => import("./pages/Admin.jsx"));
const Messages = lazy(() => import("./pages/Messages.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/owners/:id" element={<OwnerProfile />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/listings/new" element={<AddListing />} />
        <Route path="/listings/:id/edit" element={<AddListing />} />
        <Route path="/review/:bookingId" element={<ReviewPage />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/refund" element={<Refund />} />
        <Route path="/cookies" element={<Cookies />} />
        <Route path="/data-request" element={<DataRequest />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
