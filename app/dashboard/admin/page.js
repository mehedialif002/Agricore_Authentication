"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const [email, setEmail]         = useState("");
  const [firstName, setFirstName] = useState("");
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const role  = localStorage.getItem("role");

    // ✅ Token নেই বা admin না হলে login এ পাঠাও
    if (!token) { router.push("/login"); return; }
    if (role !== "admin") { router.push("/dashboard/customer"); return; }

    setEmail(localStorage.getItem("email") || "");
    setFirstName(localStorage.getItem("first_name") || "");
  }, []);

  function handleLogout() {
    localStorage.clear();
    router.push("/login");
  }

  return (
    <div style={{ fontFamily: "Arial", minHeight: "100vh", background: "#f0f0f0" }}>

      {/* Navbar */}
      <div style={{ background: "#1a3a2a", padding: "16px 30px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ color: "white", margin: 0 }}>🌱 AgriCore — Admin Panel</h2>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span style={{ color: "#aaa", fontSize: "14px" }}>👤 {firstName || email}</span>
          <button onClick={handleLogout} style={{ padding: "8px 18px", background: "#dc3545", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "14px" }}>
            Logout
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "40px 30px" }}>

        {/* Welcome */}
        <h1 style={{ color: "#1a3a2a", marginBottom: "8px" }}>Welcome back, {firstName}! 👋</h1>
        <p style={{ color: "#888", marginBottom: "30px" }}>You are logged in as <strong>Admin</strong></p>

        {/* Stats Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "20px", marginBottom: "30px" }}>
          {[
            { label: "Total Users",    value: "1,284", icon: "👥", color: "#28a745" },
            { label: "Total Orders",   value: "342",   icon: "📦", color: "#007bff" },
            { label: "Total Revenue",  value: "৳84,200", icon: "💰", color: "#fd7e14" },
            { label: "Active Farmers", value: "98",    icon: "🌾", color: "#6f42c1" },
          ].map((card, i) => (
            <div key={i} style={{ background: "white", padding: "24px", borderRadius: "10px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)", borderLeft: `4px solid ${card.color}` }}>
              <div style={{ fontSize: "28px", marginBottom: "8px" }}>{card.icon}</div>
              <div style={{ fontSize: "22px", fontWeight: "bold", color: card.color }}>{card.value}</div>
              <div style={{ fontSize: "13px", color: "#888", marginTop: "4px" }}>{card.label}</div>
            </div>
          ))}
        </div>

        {/* Admin Menu */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px" }}>
          {[
            { label: "Manage Users",    icon: "👥", desc: "সব user দেখো এবং manage করো" },
            { label: "Manage Products", icon: "🌾", desc: "Product add, edit, delete করো" },
            { label: "View Orders",     icon: "📦", desc: "সব order এর list দেখো" },
            { label: "Reports",         icon: "📊", desc: "Sales এবং analytics দেখো" },
            { label: "Settings",        icon: "⚙️",  desc: "System settings পরিবর্তন করো" },
            { label: "Notifications",   icon: "🔔", desc: "সব notification দেখো" },
          ].map((item, i) => (
            <div key={i} style={{ background: "white", padding: "24px", borderRadius: "10px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)", cursor: "pointer", transition: "transform 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
              onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
              <div style={{ fontSize: "30px", marginBottom: "10px" }}>{item.icon}</div>
              <div style={{ fontWeight: "bold", color: "#1a3a2a", marginBottom: "6px" }}>{item.label}</div>
              <div style={{ fontSize: "13px", color: "#888" }}>{item.desc}</div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}