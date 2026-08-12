import { Routes, Route } from "react-router-dom";
import NationalData from "@/pages/NationalData";
import HistoricalData from "@/pages/HistoricalData";
import ThisMonth from "@/pages/ThisMonth";
import Detail from "@/pages/Detail";
import Publish from "@/pages/Publish";
import MyInfo from "@/pages/MyInfo";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ForgotPassword from "@/pages/ForgotPassword";
import Admin from "@/pages/Admin";
import SearchPage from "@/pages/Search";
import UserDashboard from "@/pages/UserDashboard";
import FloatingPublishButton from "@/components/FloatingPublishButton";

export default function App() {
  return (
    <>
      <FloatingPublishButton />
      <Routes>
        <Route path="/" element={<NationalData />} />
        <Route path="/history" element={<HistoricalData />} />
        <Route path="/this-month" element={<ThisMonth />} />
        <Route path="/detail/:id" element={<Detail />} />
        <Route path="/publish" element={<Publish />} />
        <Route path="/my" element={<MyInfo />} />
        <Route path="/dashboard" element={<UserDashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/search" element={<SearchPage />} />
      </Routes>
    </>
  );
}