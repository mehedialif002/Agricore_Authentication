"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function CustomerDashboard() {
  const [email, setEmail]         = useState("");
  const [firstName, setFirstName] = useState("");
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const role  = localStorage.getItem("role");

    if (!token) { router.push("/login"); return; }
    if (role === "admin") { router.push("/dashboard/admin"); return; }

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
      <div style={{ background: "#28a745", padding: "16px 30px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ color: "white", margin: 0 }}>🌱 AgriCore</h2>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span style={{ color: "white", fontSize: "14px" }}>👤 {firstName || email}</span>
          <button onClick={handleLogout} style={{ padding: "8px 18px", background: "white", color: "#28a745", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "14px", fontWeight: "bold" }}>
            Logout
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "40px 30px" }}>

        {/* Welcome */}
        <h1 style={{ color: "#28a745", marginBottom: "8px" }}>স্বাগতম, {firstName}! 🌾</h1>
        <p style={{ color: "#888", marginBottom: "30px" }}>আপনার AgriCore Customer Dashboard এ আপনাকে স্বাগত জানাই</p>

        {/* Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px", marginBottom: "30px" }}>
          {[
            { label: "আমার Orders",    value: "12",  icon: "📦", color: "#28a745" },
            { label: "Wishlist",       value: "5",   icon: "❤️",  color: "#dc3545" },
            { label: "মোট খরচ",       value: "৳4,200", icon: "💰", color: "#007bff" },
          ].map((card, i) => (
            <div key={i} style={{ background: "white", padding: "24px", borderRadius: "10px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)", borderLeft: `4px solid ${card.color}` }}>
              <div style={{ fontSize: "28px", marginBottom: "8px" }}>{card.icon}</div>
              <div style={{ fontSize: "22px", fontWeight: "bold", color: card.color }}>{card.value}</div>
              <div style={{ fontSize: "13px", color: "#888", marginTop: "4px" }}>{card.label}</div>
            </div>
          ))}
        </div>

        {/* Menu */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px" }}>
          {[
            { label: "Products দেখো",  icon: "🌾", desc: "সব agricultural product দেখো" },
            { label: "আমার Orders",    icon: "📦", desc: "তোমার order history দেখো" },
            { label: "Profile Update", icon: "👤", desc: "তোমার profile update করো" },
            { label: "Support",        icon: "💬", desc: "Customer support এ যোগাযোগ করো" },
            { label: "Offers",         icon: "🎁", desc: "Special offer এবং discount দেখো" },
            { label: "Settings",       icon: "⚙️",  desc: "Account settings পরিবর্তন করো" },
          ].map((item, i) => (
            <div key={i} style={{ background: "white", padding: "24px", borderRadius: "10px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)", cursor: "pointer", transition: "transform 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
              onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
              <div style={{ fontSize: "30px", marginBottom: "10px" }}>{item.icon}</div>
              <div style={{ fontWeight: "bold", color: "#28a745", marginBottom: "6px" }}>{item.label}</div>
              <div style={{ fontSize: "13px", color: "#888" }}>{item.desc}</div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
