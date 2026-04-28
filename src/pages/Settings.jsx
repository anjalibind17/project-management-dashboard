import { useEffect, useState } from "react";
import { SaveIcon, SettingsIcon } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { assets } from "../assets/assets";
import { updateWorkspaceById } from "../features/workspaceSlice";

const Settings = () => {
    const dispatch = useDispatch();
    const { currentWorkspace, loading } = useSelector((state) => state.workspace);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        image_url: "",
    });

    useEffect(() => {
        if (currentWorkspace) {
            setFormData({
                name: currentWorkspace.name || "",
                description: currentWorkspace.description || "",
                image_url: currentWorkspace.image_url || "",
            });
        }
    }, [currentWorkspace]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!currentWorkspace) {
            toast.error("Please select a workspace first");
            return;
        }

        if (!formData.name.trim()) {
            toast.error("Workspace name is required");
            return;
        }

        try {
            await dispatch(
                updateWorkspaceById({
                    workspaceId: currentWorkspace.id,
                    workspaceData: {
                        name: formData.name.trim(),
                        description: formData.description.trim() || null,
                        image_url: formData.image_url || assets.workspace_img_default,
                    },
                })
            ).unwrap();
            toast.success("Settings updated successfully");
        } catch (error) {
            toast.error(error || "Failed to update settings");
        }
    };

    if (!currentWorkspace) {
        return (
            <div className="max-w-4xl mx-auto text-center py-20">
                <SettingsIcon className="size-10 mx-auto mb-4 text-gray-400 dark:text-zinc-500" />
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">No workspace selected</h1>
                <p className="text-sm text-gray-500 dark:text-zinc-400 mt-2">Create or select a workspace to manage settings.</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-1">Settings</h1>
                <p className="text-gray-500 dark:text-zinc-400 text-sm">Manage your current workspace details</p>
            </div>

            <form onSubmit={handleSubmit} className="border border-gray-200 dark:border-zinc-800 rounded-lg p-6 bg-white dark:bg-zinc-950 dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 space-y-5">
                <div className="flex items-center gap-4">
                    <img src={formData.image_url || assets.workspace_img_default} alt={formData.name || "Workspace"} className="size-14 rounded shadow object-cover" />
                    <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{currentWorkspace.name}</p>
                        <p className="text-xs text-gray-500 dark:text-zinc-400">{currentWorkspace.members?.length || 0} members</p>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">Workspace Name</label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">Description</label>
                    <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-200 text-sm h-24 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        placeholder="Describe this workspace"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-zinc-300 mb-2">Workspace Icon URL</label>
                    <input
                        type="url"
                        value={formData.image_url}
                        onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                        className="w-full px-3 py-2 rounded border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        placeholder="https://example.com/icon.png"
                    />
                </div>

                <div className="flex justify-end">
                    <button type="submit" disabled={loading} className="flex items-center gap-2 px-5 py-2 text-sm rounded bg-gradient-to-br from-blue-500 to-blue-600 text-white hover:opacity-90 disabled:opacity-60 transition">
                        <SaveIcon className="size-4" />
                        {loading ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Settings;
