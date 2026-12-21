import { useNavigate } from "react-router-dom"
import { login } from "../api/auth";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import AuthSidePanel from "../components/AuthSidePanel";

// Seeded demo owner (backend/prisma/seed.js) so recruiters can look around in one click
const DEMO_ACCOUNT = { email: "owner@example.com", password: "12345678" };

export default function Login() {
    const navigate = useNavigate();
    const { fetchUser } = useAuth();
    const [form,setForm] = useState({email:"", password:""});
    const [error,setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({...form,[e.target.name]:e.target.value});
    };
    const validateForm = () => {
        if (!form.email.trim()) return "Email is required";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Enter a valid email address";
        if (!form.password.trim()) return "Password is required";
        return null;
    };

    const handleLogin = async(credentials = form) => {
        const validationError = credentials === form ? validateForm() : null;
        if (validationError) {
            setError(validationError);
            return;
        }
        try{
            setLoading(true)
            setError("");
            await login(credentials);
            await fetchUser();
            navigate("/dashboard");
        }catch(err){
            setError(err.response?.data?.message || "Login failed");
        }finally{
            setLoading(false);
        }

    }
    return (
        <>
            <div className="signuppage">
                <div className="signupbox">
                    <AuthSidePanel title="Your books, balanced and in one place." />
                    <div className="signupright">
                        <img src="/logo.svg" alt="" />
                        <h2>Welcome Back!</h2>
                        <input name = "email" type="email" placeholder="Email" onChange={handleChange} />
                        <input name = "password" type="password" placeholder="Password" onChange={handleChange} />
                        {error && <p className="errortext">{error}</p>}
                        <button disabled={loading} className="signupbtn" onClick={() => handleLogin()}>{loading ? "Logging in..." : "Login"}</button>
                        <button disabled={loading} className="demobtn" onClick={() => handleLogin(DEMO_ACCOUNT)}>
                            Try the demo account
                        </button>
                        <p>
                            Don't have an account?
                            <button className="signup-change" onClick={() => navigate("../signup")}> <u>Sign up</u></button>
                        </p>

                    </div>
                </div>
            </div>
        </>
    )
}