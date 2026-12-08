import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider, useAuth } from "./context/AuthContext";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import LoginPage from "./pages/LoginPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage";
import "./App.css";

const DoctorPanel = lazy(() => import("./pages/DoctorPanel"));

function HomeRedirect() {
    const { token, role } = useAuth();
    if (!token) return <Navigate to="/login" replace />;
    return <Navigate to={role === "doctor" ? "/doctor" : "/appointments"} replace />;
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <div className="app-shell">
                    <NavBar />
                    <main className="main-content">
                        <Suspense fallback={<div className="state-box">Loading module...</div>}>
                            <Routes>
                                <Route path="/" element={<HomeRedirect />} />
                                <Route path="/login" element={<LoginPage />} />
                                <Route
                                    path="/book"
                                    element={
                                        <ProtectedRoute allowedRoles={["patient"]}>
                                            <BookAppointmentPage />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/appointments"
                                    element={
                                        <ProtectedRoute allowedRoles={["patient"]}>
                                            <MyAppointmentsPage />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/doctor"
                                    element={
                                        <ProtectedRoute allowedRoles={["doctor"]}>
                                            <DoctorPanel />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route path="*" element={<HomeRedirect />} />
                            </Routes>
                        </Suspense>
                    </main>
                </div>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
