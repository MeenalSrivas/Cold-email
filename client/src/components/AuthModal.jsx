
import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";

function AuthModal({ onClose, onAuthenticated }) {
    const [mode, setMode] = useState("signup");
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError("");
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const endpoint =
                mode === "signup"
                    ? "http://localhost:5000/api/auth/signup"
                    : "http://localhost:5000/api/auth/login";

            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Authentication failed.");
            }

            localStorage.setItem("token", data.token);
            onAuthenticated(data.user);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleGoogleSuccess(credentialResponse) {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/google",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        credential: credentialResponse.credential,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Google sign-in failed.");
            }

            localStorage.setItem("token", data.token);
            onAuthenticated(data.user);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-overlay" onClick={onClose}>
            <div
                className="auth-modal"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    className="auth-close"
                    onClick={onClose}
                >
                    ×
                </button>

                <span className="section-label">
                    {mode === "signup" ? "GET STARTED" : "WELCOME BACK"}
                </span>

                <h2>
                    {mode === "signup"
                        ? "Create your account"
                        : "Sign in to Coldmail"}
                </h2>

                <p className="auth-description">
                    {mode === "signup"
                        ? "Create an account to continue your career journey."
                        : "Sign in to pick up where you left off."}
                </p>

                <div className="auth-tabs">
                    <button
                        type="button"
                        className={mode === "signup" ? "active" : ""}
                        onClick={() => {
                            setMode("signup");
                            setError("");
                        }}
                    >
                        Sign up
                    </button>

                    <button
                        type="button"
                        className={mode === "login" ? "active" : ""}
                        onClick={() => {
                            setMode("login");
                            setError("");
                        }}
                    >
                        Sign in
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    {mode === "signup" && (
                        <div className="form-field">
                            <label htmlFor="auth-username">Username</label>
                            <input
                                id="auth-username"
                                name="username"
                                placeholder="Enter your username"
                                value={formData.username}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    )}

                    <div className="form-field">
                        <label htmlFor="auth-email">Email address</label>
                        <input
                            id="auth-email"
                            name="email"
                            type="email"
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="auth-password">Password</label>
                        <input
                            id="auth-password"
                            name="password"
                            type="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            minLength={8}
                            required
                        />
                    </div>

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    <button
                        type="submit"
                        className="continue-button auth-submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Please wait..."
                            : mode === "signup"
                                ? "Create account"
                                : "Sign in"}
                    </button>
                </form>

                {mode === "login" && (
                    <>
                        <div className="auth-divider">
                            <span>OR</span>
                        </div>

                        <div className="google-login">
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={() => setError("Google sign-in failed.")}
                                text="signin_with"
                                shape="rectangular"
                                width="100%"
                            />
                        </div>
                    </>
                )}

                <p className="auth-switch">
                    {mode === "signup"
                        ? "Already have an account?"
                        : "Don't have an account?"}

                    <button
                        type="button"
                        onClick={() => {
                            setMode(mode === "signup" ? "login" : "signup");
                            setError("");
                        }}
                    >
                        {mode === "signup" ? "Sign in" : "Sign up"}
                    </button>
                </p>
            </div>
        </div>
    );
}

export default AuthModal;
