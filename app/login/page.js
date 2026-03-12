"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./login.module.css";

export default function LoginPage() {
    const [activeTab, setActiveTab] = useState("login");
    const [loginData, setLoginData] = useState({ email: "", password: "" });
    const [registerData, setRegisterData] = useState({ first_name: "", last_name: "", email: "", password: "" });
    const [loginMsg, setLoginMsg] = useState({ text: "", type: "" });
    const [registerMsg, setRegisterMsg] = useState({ text: "", type: "" });
    const [loginLoading, setLoginLoading] = useState(false);
    const [registerLoading, setRegisterLoading] = useState(false);

    const router = useRouter();
    const BASE_URL = "http://127.0.0.1:8000";

    // ── Google Script Load ──
    useEffect(() => {
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = () => initGoogle();
        document.body.appendChild(script);
        return () => document.body.removeChild(script);
    }, []);

    // ── Google Init ──
    function initGoogle() {
        if (!window.google) return;
        window.google.accounts.id.initialize({
            client_id: "101204484621-jvecmcb4qikvqhphkuh3nnqc2r8fumr5.apps.googleusercontent.com",
            callback: handleGoogleResponse
        });

        const loginBtn = document.getElementById("googleBtnLogin");
        const regBtn = document.getElementById("googleBtnRegister");

        if (loginBtn) {
            window.google.accounts.id.renderButton(loginBtn, { theme: "outline", size: "large", width: "320" });
        }
        if (regBtn) {
            window.google.accounts.id.renderButton(regBtn, { theme: "outline", size: "large", width: "320" });
        }
    }

    // ── Google Response ──
    async function handleGoogleResponse(response) {
    const activeMsg = activeTab === "login" ? setLoginMsg : setRegisterMsg;
    activeMsg({ text: "⏳ Google account verify হচ্ছে...", type: "loading" });

    try {
      const res  = await fetch(BASE_URL + "/google_login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: response.credential })
      });
      const data = await res.json();

      if (data.status && data.tokens) {
        // ✅ Token save করো
        localStorage.setItem("access_token",  data.tokens.access);
        localStorage.setItem("refresh_token", data.tokens.refresh);
        localStorage.setItem("role",          data.role || "customer");
        localStorage.setItem("email",         data.email || "");
        localStorage.setItem("first_name",    data.first_name || "");

        activeMsg({ text: "✅ Google login সফল! Redirecting...", type: "success" });

        // ✅ Role অনুযায়ী redirect
        const role = data.role || "customer";
        setTimeout(() => {
          if (role === "admin") {
            router.push("/dashboard/admin");
          } else {
            router.push("/dashboard/customer");
          }
        }, 1000);

      } else {
        activeMsg({ text: "❌ " + (data.error || "Google login failed."), type: "error" });
      }
    } catch {
      activeMsg({ text: "❌ Server এ connect করা যাচ্ছে না।", type: "error" });
    }
  }

    // ── Re-render Google button when tab switches ──
    useEffect(() => {
        if (window.google) {
            setTimeout(() => initGoogle(), 100);
        }
    }, [activeTab]);

    function switchTab(tab) {
        setActiveTab(tab);
        setLoginMsg({ text: "", type: "" });
        setRegisterMsg({ text: "", type: "" });
        setLoginData({ email: "", password: "" });
        setRegisterData({ first_name: "", last_name: "", email: "", password: "" });
    }

    async function handleLogin() {
        if (!loginData.email || !loginData.password) {
            setLoginMsg({ text: "⚠️ Email এবং Password দিন।", type: "error" });
            return;
        }
        setLoginLoading(true);
        setLoginMsg({ text: "⏳ Login হচ্ছে...", type: "loading" });
        try {
            const res = await fetch(BASE_URL + "/api/token/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: loginData.email, password: loginData.password })
            });
            const data = await res.json();
            if (res.ok && data.access) {
                // ✅ Token এবং role save করো
                localStorage.setItem("access_token", data.access);
                localStorage.setItem("refresh_token", data.refresh);
                localStorage.setItem("role", data.role);
                localStorage.setItem("email", data.email);
                localStorage.setItem("first_name", data.first_name);

                setLoginMsg({ text: "✅ Login সফল! Redirecting...", type: "success" });
                setLoginData({ email: "", password: "" });

                // ✅ Role অনুযায়ী redirect
                if (data.role === "admin") {
                    setTimeout(() => router.push("/dashboard/admin"), 1000);
                } else {
                    setTimeout(() => router.push("/dashboard/customer"), 1000);
                }
            } else {
                setLoginMsg({ text: "❌ " + (data.detail || "Email বা Password ভুল।"), type: "error" });
            }
        } catch {
            setLoginMsg({ text: "❌ Server এ connect করা যাচ্ছে না।", type: "error" });
        }
        setLoginLoading(false);
    }

    async function handleRegister() {
        if (!registerData.email || !registerData.password) {
            setRegisterMsg({ text: "⚠️ Email এবং Password দিন।", type: "error" });
            return;
        }
        if (registerData.password.length < 8) {
            setRegisterMsg({ text: "⚠️ Password কমপক্ষে ৮ অক্ষর হতে হবে।", type: "error" });
            return;
        }
        setRegisterLoading(true);
        setRegisterMsg({ text: "⏳ Account তৈরি হচ্ছে...", type: "loading" });
        try {
            const res = await fetch(BASE_URL + "/register/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(registerData)
            });
            const data = await res.json();
            if (res.ok && data.status) {
                localStorage.setItem("access_token", data.tokens.access);
                localStorage.setItem("refresh_token", data.tokens.refresh);
                setRegisterMsg({ text: "✅ Account তৈরি হয়েছে! Welcome " + (registerData.first_name || registerData.email), type: "success" });
                setRegisterData({ first_name: "", last_name: "", email: "", password: "" });
                setTimeout(() => router.push("/dashboard"), 1000);
            } else {
                const err = (data.email && data.email[0]) || (data.password && data.password[0]) || data.error || "Registration failed।";
                setRegisterMsg({ text: "❌ " + err, type: "error" });
            }
        } catch {
            setRegisterMsg({ text: "❌ Server এ connect করা যাচ্ছে না।", type: "error" });
        }
        setRegisterLoading(false);
        if (data.role === "admin") {
            setTimeout(() => router.push("/dashboard/admin"), 1000);
        } else {
            setTimeout(() => router.push("/dashboard/customer"), 1000);
        }
    }

    return (
        <div className={styles.page}>
            <div className={styles.box}>

                {/* Brand */}
                <div className={styles.brand}>
                    <h1>🌱 AgriCore</h1>
                    <p>Smart Agricultural Management</p>
                </div>

                {/* Tabs */}
                <div className={styles.tabs}>
                    <div className={`${styles.tab} ${activeTab === "login" ? styles.active : ""}`} onClick={() => switchTab("login")}>Login</div>
                    <div className={`${styles.tab} ${activeTab === "register" ? styles.active : ""}`} onClick={() => switchTab("register")}>Register</div>
                </div>

                {/* ── LOGIN ── */}
                {activeTab === "login" && (
                    <div>
                        <div className={styles.inputWrap}>
                            <span className={styles.icon}>✉️</span>
                            <input type="text" placeholder="e.g. john@example.com"
                                value={loginData.email}
                                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                                autoComplete="off" />
                        </div>
                        <div className={styles.inputWrap}>
                            <span className={styles.icon}>🔒</span>
                            <input type="password" placeholder="Enter your password"
                                value={loginData.password}
                                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                                autoComplete="new-password" />
                        </div>

                        <button className={styles.btn} onClick={handleLogin} disabled={loginLoading}>
                            {loginLoading ? "Login হচ্ছে..." : "Login"}
                        </button>

                        {loginMsg.text && (
                            <div className={`${styles.msg} ${styles[loginMsg.type]}`}>{loginMsg.text}</div>
                        )}

                        <div className={styles.divider}><span>or continue with</span></div>
                        <div className={styles.googleWrap} id="googleBtnLogin"></div>
                    </div>
                )}

                {/* ── REGISTER ── */}
                {activeTab === "register" && (
                    <div>
                        <div className={styles.inputWrap}>
                            <span className={styles.icon}>👤</span>
                            <input type="text" placeholder="e.g. John"
                                value={registerData.first_name}
                                onChange={(e) => setRegisterData({ ...registerData, first_name: e.target.value })}
                                autoComplete="off" />
                        </div>
                        <div className={styles.inputWrap}>
                            <span className={styles.icon}>👤</span>
                            <input type="text" placeholder="e.g. Doe"
                                value={registerData.last_name}
                                onChange={(e) => setRegisterData({ ...registerData, last_name: e.target.value })}
                                autoComplete="off" />
                        </div>
                        <div className={styles.inputWrap}>
                            <span className={styles.icon}>✉️</span>
                            <input type="text" placeholder="e.g. john@example.com"
                                value={registerData.email}
                                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                                autoComplete="off" />
                        </div>
                        <div className={styles.inputWrap}>
                            <span className={styles.icon}>🔒</span>
                            <input type="password" placeholder="Min. 8 characters"
                                value={registerData.password}
                                onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                                onKeyDown={(e) => e.key === "Enter" && handleRegister()}
                                autoComplete="new-password" />
                        </div>

                        <button className={styles.btn} onClick={handleRegister} disabled={registerLoading}>
                            {registerLoading ? "তৈরি হচ্ছে..." : "Create Account"}
                        </button>

                        {registerMsg.text && (
                            <div className={`${styles.msg} ${styles[registerMsg.type]}`}>{registerMsg.text}</div>
                        )}

                        <div className={styles.divider}><span>or continue with</span></div>
                        <div className={styles.googleWrap} id="googleBtnRegister"></div>
                    </div>
                )}

            </div>
        </div>
    );
}
