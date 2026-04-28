import { assets } from "../assets/assets";

const WORKSPACES_KEY = "job_portal_workspaces";
const SESSION_KEY = "user";

const wait = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

const readJson = (key, fallback) => {
    try {
        return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
        return fallback;
    }
};

const writeWorkspaces = (workspaces) => {
    localStorage.setItem(WORKSPACES_KEY, JSON.stringify(workspaces));
};

const getCurrentUser = () => readJson(SESSION_KEY, null);

const ensureWorkspaces = () => {
    const existing = readJson(WORKSPACES_KEY, null);

    if (Array.isArray(existing)) {
        return existing;
    }

    writeWorkspaces([]);
    localStorage.removeItem("currentWorkspaceId");
    return [];
};

export const createWorkspaceAPI = async (workspaceData) => {
    await wait();

    const user = getCurrentUser();

    if (!user) {
        throw new Error("Please login first");
    }

    const name = workspaceData.name?.trim();

    if (!name) {
        throw new Error("Workspace name is required");
    }

    const now = new Date().toISOString();
    const workspace = {
        id: `org_${Date.now()}`,
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
        description: workspaceData.description?.trim() || null,
        settings: {},
        ownerId: user.id,
        owner: user,
        image_url: workspaceData.image_url || assets.workspace_img_default,
        members: [
            {
                id: `member_${Date.now()}`,
                userId: user.id,
                workspaceId: "",
                message: "",
                role: "ADMIN",
                user,
            },
        ],
        projects: [],
        createdAt: now,
        updatedAt: now,
    };

    workspace.members[0].workspaceId = workspace.id;

    const workspaces = ensureWorkspaces();
    writeWorkspaces([...workspaces, workspace]);
    localStorage.setItem("currentWorkspaceId", workspace.id);

    return workspace;
};

export const deleteWorkspaceAPI = async (workspaceId) => {
    await wait();

    const workspaces = ensureWorkspaces();
    const workspace = workspaces.find((item) => item.id === workspaceId);

    if (!workspace) {
        throw new Error("Workspace not found");
    }

    const nextWorkspaces = workspaces.filter((item) => item.id !== workspaceId);
    writeWorkspaces(nextWorkspaces);

    return { id: workspaceId };
};

export const getWorkspacesAPI = async () => {
    await wait();
    return ensureWorkspaces();
};

export const updateWorkspaceAPI = async (workspaceId, workspaceData) => {
    await wait();

    const workspaces = ensureWorkspaces();
    const workspace = workspaces.find((item) => item.id === workspaceId);

    if (!workspace) {
        throw new Error("Workspace not found");
    }

    const updatedWorkspace = {
        ...workspace,
        ...workspaceData,
        id: workspace.id,
        updatedAt: new Date().toISOString(),
    };

    writeWorkspaces(
        workspaces.map((item) => (item.id === workspaceId ? updatedWorkspace : item))
    );

    return updatedWorkspace;
};
