import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

function LoginPage() {
    const { token, role, login } = useAuth();
    const navigate = useNavigate();

    const [mode, setMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    useEffect(() => {
        if (token) {
            navigate(role === "doctor" ? "/doctor" : "/appointments", { replace: true });
        }
    }, [token, role, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccessMsg("");
        setLoading(true);

        try {
            if (mode === "login") {
                const { data } = await apiRequest("/api/v1/auth/login", {
                    method: "POST",
                    body: { email, password }
                });
                login(data.user, data.token);
                navigate(data.user.role === "doctor" ? "/doctor" : "/appointments", { replace: true });
            } else {
                await apiRequest("/api/v1/auth/register", {
                    method: "POST",
                    body: { name, email, password, phone }
                });
                setSuccessMsg("Registration successful. Please sign in with your credentials.");
                setMode("login");
                setPassword("");
            }
        } catch (err) {
            setError(err.message || "Authentication failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="card auth-card">
                <div className="auth-tabs">
                    <button
                        type="button"
                        className={`tab-btn ${mode === "login" ? "active" : ""}`}
                        onClick={() => {
                            setMode("login");
                            setError("");
                        }}
                    >
                        Sign In
                    </button>
                    <button
                        type="button"
                        className={`tab-btn ${mode === "register" ? "active" : ""}`}
                        onClick={() => {
                            setMode("register");
                            setError("");
                            setSuccessMsg("");
                        }}
                    >
                        Patient Register
                    </button>
                </div>

                <h1>{mode === "login" ? "Welcome to MediSlot" : "Create Patient Account"}</h1>
                <p className="subtitle">
                    {mode === "login"
                        ? "Sign in to book or manage clinic appointments."
                        : "Register to book in-person or video consultations."}
                </p>

                {error && <div className="alert alert-error">{error}</div>}
                {successMsg && <div className="alert alert-success">{successMsg}</div>}

                <form onSubmit={handleSubmit} className="form-stack">
                    {mode === "register" && (
                        <label className="field">
                            <span>Full Name</span>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Aarav Mehta"
                                required
                            />
                        </label>
                    )}

                    <label className="field">
                        <span>Email Address</span>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            required
                        />
                    </label>

                    <label className="field">
                        <span>Password</span>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter password"
                            required
                        />
                    </label>

                    {mode === "register" && (
                        <label className="field">
                            <span>Phone (10 digits)</span>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                pattern="[0-9]{10}"
                                placeholder="9876543210"
                            />
                        </label>
                    )}

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Register"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default LoginPage;
