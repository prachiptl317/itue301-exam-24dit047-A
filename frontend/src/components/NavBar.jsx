import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavBar() {
    const { user, token, role, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <header className="navbar">
            <div className="navbar-inner">
                <NavLink to={token ? (role === "doctor" ? "/doctor" : "/appointments") : "/login"} className="brand">
                    <span className="brand-mark">+</span>
                    <div>
                        <span className="brand-name">MediSlot</span>
                        <span className="brand-sub">Clinic Appointment System</span>
                    </div>
                </NavLink>

                {token ? (
                    <nav className="nav-links" aria-label="Main navigation">
                        {role === "patient" && (
                            <>
                                <NavLink
                                    to="/book"
                                    className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                                >
                                    Book Appointment
                                </NavLink>
                                <NavLink
                                    to="/appointments"
                                    className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                                >
                                    My Appointments
                                </NavLink>
                            </>
                        )}

                        {role === "doctor" && (
                            <NavLink
                                to="/doctor"
                                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                            >
                                Doctor Panel
                            </NavLink>
                        )}

                        <div className="nav-user">
                            <div className="nav-user-meta">
                                <span className="nav-user-name">{user?.name || "User"}</span>
                                <span className={`role-pill role-${role}`}>{role}</span>
                            </div>
                            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                                Logout
                            </button>
                        </div>
                    </nav>
                ) : (
                    <nav className="nav-links" aria-label="Guest navigation">
                        <NavLink
                            to="/login"
                            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                        >
                            Sign In
                        </NavLink>
                    </nav>
                )}
            </div>
        </header>
    );
}

export default NavBar;
