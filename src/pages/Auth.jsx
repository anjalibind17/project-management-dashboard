import { useEffect, useState } from "react";
import { BriefcaseBusiness, Loader2Icon, LogIn, UserPlus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { clearError, signIn, signUp } from "../features/authSlice";

const Auth = ({ mode = "login" }) => {
    const isSignup = mode === "signup";
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { loading, error, isAuthenticated } = useSelector((state) => state.auth);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
    });

    useEffect(() => {
        dispatch(clearError());
    }, [dispatch, mode]);

    useEffect(() => {
        if (isAuthenticated) {
            navigate(location.state?.from?.pathname || "/", { replace: true });
        }
    }, [isAuthenticated, location.state?.from?.pathname, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (isSignup) {
                await dispatch(signUp(formData)).unwrap();
                toast.success("Account created successfully");
            } else {
                await dispatch(signIn(formData)).unwrap();
                toast.success("Logged in successfully");
            }
        } catch (err) {
            toast.error(err || "Something went wrong");
        }
    };

    return (
        <div className="min-h-screen bg-white dark:bg-zinc-950 text-gray-900 dark:text-white flex items-center justify-center px-6 py-10">
            <div className="w-full max-w-md">
                <div className="mb-8 flex items-center gap-3">
                    <span className="size-11 rounded bg-blue-600 text-white flex items-center justify-center">
                        <BriefcaseBusiness size={22} />
                    </span>
                    <div>
                        <h1 className="text-2xl font-semibold">Job Portal</h1>
                        <p className="text-sm text-gray-500 dark:text-zinc-400">
                            {isSignup ? "Create your workspace account" : "Login to manage workspaces"}
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 border border-gray-200 dark:border-zinc-800 rounded-lg p-6 bg-white dark:bg-zinc-900 shadow-sm">
                    {isSignup && (
                        <div>
                            <label className="block text-sm font-medium mb-2">Full name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-3 py-2 rounded border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                                placeholder="Your name"
                                required
                            />
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium mb-2">Email</label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Password</label>
                        <input
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="Minimum 6 characters"
                            minLength={6}
                            required
                        />
                    </div>

                    {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
                    >
                        {loading ? <Loader2Icon className="size-4 animate-spin" /> : isSignup ? <UserPlus size={16} /> : <LogIn size={16} />}
                        {isSignup ? "Create Account" : "Login"}
                    </button>
                </form>

                <p className="mt-5 text-sm text-center text-gray-600 dark:text-zinc-400">
                    {isSignup ? "Already have an account?" : "New here?"}{" "}
                    <Link to={isSignup ? "/login" : "/signup"} className="text-blue-600 dark:text-blue-400 font-medium">
                        {isSignup ? "Login" : "Create account"}
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Auth;
