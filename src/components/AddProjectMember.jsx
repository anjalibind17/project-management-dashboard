import { useMemo, useState } from "react";
import { Mail, UserPlus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { addProjectMember } from "../features/workspaceSlice";
import { assets } from "../assets/assets";

const USERS_KEY = "job_portal_users";

const readRegisteredUsers = () => {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
        return [];
    }
};

const AddProjectMember = ({ isDialogOpen, setIsDialogOpen }) => {
    const dispatch = useDispatch();

    const [searchParams] = useSearchParams();

    const id = searchParams.get('id');

    const currentWorkspace = useSelector((state) => state.workspace?.currentWorkspace || null);
    const currentUser = useSelector((state) => state.auth?.user || null);

    const project = currentWorkspace?.projects.find((p) => p.id === id);
    const projectMembersEmails = useMemo(
        () => project?.members?.map((member) => member.user.email?.toLowerCase()) || [],
        [project?.members]
    );
    const availableUsers = useMemo(() => {
        const usersByEmail = new Map();

        [...readRegisteredUsers(), ...(currentWorkspace?.members || []).map((member) => member.user), currentUser]
            .filter(Boolean)
            .forEach((user) => {
                const email = user.email?.trim().toLowerCase();

                if (!email || projectMembersEmails.includes(email)) return;

                usersByEmail.set(email, {
                    id: user.id,
                    name: user.name || email.split("@")[0],
                    email,
                    image: user.image || assets.profile_img_a,
                    createdAt: user.createdAt || new Date().toISOString(),
                    updatedAt: user.updatedAt || new Date().toISOString(),
                });
            });

        return Array.from(usersByEmail.values());
    }, [currentUser, currentWorkspace?.members, projectMembersEmails]);

    const [email, setEmail] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!project || !currentWorkspace) {
            toast.error("Project not found");
            return;
        }

        if (!email) {
            toast.error("Please select a member");
            return;
        }

        const selectedUser = availableUsers.find((user) => user.email === email);

        if (!selectedUser) {
            toast.error("User not found");
            return;
        }

        setIsAdding(true);

        try {
            dispatch(
                addProjectMember({
                    projectId: project.id,
                    member: {
                        id: `project_member_${project.id}_${selectedUser.id}`,
                        userId: selectedUser.id,
                        projectId: project.id,
                        user: selectedUser,
                    },
                })
            );
            toast.success("Member added to project");
            setEmail("");
            setIsDialogOpen(false);
        } catch (error) {
            toast.error(error?.message || "Failed to add member");
        } finally {
            setIsAdding(false);
        }
    };

    if (!isDialogOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/20 dark:bg-black/50 backdrop-blur flex items-center justify-center z-50">
            <div className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl p-6 w-full max-w-md text-zinc-900 dark:text-zinc-200">
                {/* Header */}
                <div className="mb-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <UserPlus className="size-5 text-zinc-900 dark:text-zinc-200" /> Add Member to Project
                    </h2>
                    {currentWorkspace && (
                        <p className="text-sm text-zinc-700 dark:text-zinc-400">
                            Adding to Project: <span className="text-blue-600 dark:text-blue-400">{project?.name}</span>
                        </p>
                    )}
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Email */}
                    <div className="space-y-2">
                        <label htmlFor="email" className="text-sm font-medium text-zinc-900 dark:text-zinc-200">
                            Email Address
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 dark:text-zinc-400 w-4 h-4" />
                            <select value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10 mt-1 w-full rounded border border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200 text-sm placeholder-zinc-400 dark:placeholder-zinc-500 py-2 focus:outline-none focus:border-blue-500" required >
                                <option value="">Select a member</option>
                                {availableUsers.map((user) => (
                                        <option key={user.id} value={user.email}> {user.email} </option>
                                    ))}
                            </select>
                            {availableUsers.length === 0 && (
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
                                    No registered users available to add.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={() => setIsDialogOpen(false)} className="px-5 py-2 text-sm rounded border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition" >
                            Cancel
                        </button>
                        <button type="submit" disabled={isAdding || !currentWorkspace} className="px-5 py-2 text-sm rounded bg-gradient-to-br from-blue-500 to-blue-600 hover:opacity-90 text-white disabled:opacity-50 transition" >
                            {isAdding ? "Adding..." : "Add Member"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddProjectMember;
