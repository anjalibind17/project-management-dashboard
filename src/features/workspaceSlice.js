import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { 
    createWorkspaceAPI, 
    deleteWorkspaceAPI, 
    getWorkspacesAPI,
    updateWorkspaceAPI 
} from "../services/workspaceAPI";

const WORKSPACES_KEY = "job_portal_workspaces";

const persistWorkspaces = (workspaces) => {
    localStorage.setItem(WORKSPACES_KEY, JSON.stringify(workspaces));
};

// Async Thunks
export const createWorkspace = createAsyncThunk(
    'workspace/createWorkspace',
    async (workspaceData, { rejectWithValue }) => {
        try {
            const response = await createWorkspaceAPI(workspaceData);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const deleteWorkspaceById = createAsyncThunk(
    'workspace/deleteWorkspace',
    async (workspaceId, { rejectWithValue }) => {
        try {
            await deleteWorkspaceAPI(workspaceId);
            return workspaceId;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const fetchWorkspaces = createAsyncThunk(
    'workspace/fetchWorkspaces',
    async (_, { rejectWithValue }) => {
        try {
            const response = await getWorkspacesAPI();
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const updateWorkspaceById = createAsyncThunk(
    'workspace/updateWorkspace',
    async ({ workspaceId, workspaceData }, { rejectWithValue }) => {
        try {
            const response = await updateWorkspaceAPI(workspaceId, workspaceData);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const initialState = {
    workspaces: [],
    currentWorkspace: null,
    loading: false,
    error: null,
};

const workspaceSlice = createSlice({
    name: "workspace",
    initialState,
    reducers: {
        setWorkspaces: (state, action) => {
            state.workspaces = action.payload;
        },
        setCurrentWorkspace: (state, action) => {
            localStorage.setItem("currentWorkspaceId", action.payload);
            state.currentWorkspace = state.workspaces.find((w) => w.id === action.payload);
        },
        addWorkspace: (state, action) => {
            state.workspaces.push(action.payload);

            // set current workspace to the new workspace
            if (state.currentWorkspace?.id !== action.payload.id) {
                state.currentWorkspace = action.payload;
            }
        },
        updateWorkspace: (state, action) => {
            state.workspaces = state.workspaces.map((w) =>
                w.id === action.payload.id ? action.payload : w
            );

            // if current workspace is updated, set it to the updated workspace
            if (state.currentWorkspace?.id === action.payload.id) {
                state.currentWorkspace = action.payload;
            }
        },
        addWorkspaceMember: (state, action) => {
            if (!state.currentWorkspace) return;

            const member = action.payload;
            const alreadyAdded = state.currentWorkspace.members?.some(
                (workspaceMember) => workspaceMember.user?.email === member.user?.email
            );

            if (alreadyAdded) return;

            state.currentWorkspace = {
                ...state.currentWorkspace,
                members: [...(state.currentWorkspace.members || []), member],
                updatedAt: new Date().toISOString(),
            };
            state.workspaces = state.workspaces.map((workspace) =>
                workspace.id === state.currentWorkspace.id ? state.currentWorkspace : workspace
            );
            persistWorkspaces(state.workspaces);
        },
        deleteWorkspace: (state, action) => {
            state.workspaces = state.workspaces.filter((w) => w.id !== action.payload);
            if (state.currentWorkspace?.id === action.payload) {
                state.currentWorkspace = state.workspaces[0] || null;
            }
        },
        addProject: (state, action) => {
            if (!state.currentWorkspace) return;

            const updatedProjects = [...state.currentWorkspace.projects, action.payload];

            state.currentWorkspace = {
                ...state.currentWorkspace,
                projects: updatedProjects,
            };
            state.workspaces = state.workspaces.map((w) =>
                w.id === state.currentWorkspace.id ? state.currentWorkspace : w
            );
            persistWorkspaces(state.workspaces);
        },
        updateProject: (state, action) => {
            if (!state.currentWorkspace) return;

            const updatedProject = action.payload;
            const updatedProjects = state.currentWorkspace.projects.map((project) =>
                project.id === updatedProject.id ? updatedProject : project
            );

            state.currentWorkspace = {
                ...state.currentWorkspace,
                projects: updatedProjects,
            };
            state.workspaces = state.workspaces.map((workspace) =>
                workspace.id === state.currentWorkspace.id ? state.currentWorkspace : workspace
            );
            persistWorkspaces(state.workspaces);
        },
        deleteProject: (state, action) => {
            const projectId = action.payload;

            if (!state.currentWorkspace) return;

            state.currentWorkspace.projects = state.currentWorkspace.projects.filter(
                (project) => project.id !== projectId
            );
            state.workspaces = state.workspaces.map((workspace) =>
                workspace.id === state.currentWorkspace.id
                    ? { ...workspace, projects: state.currentWorkspace.projects }
                    : workspace
            );
            persistWorkspaces(state.workspaces);
        },
        addProjectMember: (state, action) => {
            if (!state.currentWorkspace) return;

            const { projectId, member } = action.payload;
            const isWorkspaceMember = state.currentWorkspace.members?.some(
                (workspaceMember) => workspaceMember.user?.email === member.user?.email
            );
            const workspaceMembers = isWorkspaceMember
                ? state.currentWorkspace.members
                : [
                    ...(state.currentWorkspace.members || []),
                    {
                        id: `workspace_member_${state.currentWorkspace.id}_${member.userId}`,
                        userId: member.userId,
                        workspaceId: state.currentWorkspace.id,
                        message: "",
                        role: "MEMBER",
                        user: member.user,
                    },
                ];
            const updatedProjects = state.currentWorkspace.projects.map((project) => {
                if (project.id !== projectId) return project;

                const alreadyAdded = project.members?.some(
                    (projectMember) => projectMember.user?.email === member.user?.email
                );

                if (alreadyAdded) return project;

                return {
                    ...project,
                    members: [...(project.members || []), member],
                    updatedAt: new Date().toISOString(),
                };
            });

            state.currentWorkspace = {
                ...state.currentWorkspace,
                members: workspaceMembers,
                projects: updatedProjects,
            };
            state.workspaces = state.workspaces.map((workspace) =>
                workspace.id === state.currentWorkspace.id ? state.currentWorkspace : workspace
            );
            persistWorkspaces(state.workspaces);
        },
        addTask: (state, action) => {
            if (!state.currentWorkspace) return;

            const task = action.payload;
            const updatedProjects = state.currentWorkspace.projects.map((project) =>
                project.id === task.projectId
                    ? { ...project, tasks: [...(project.tasks || []), task], updatedAt: new Date().toISOString() }
                    : project
            );

            state.currentWorkspace = {
                ...state.currentWorkspace,
                projects: updatedProjects,
            };
            state.workspaces = state.workspaces.map((w) =>
                w.id === state.currentWorkspace.id ? state.currentWorkspace : w
            );
            persistWorkspaces(state.workspaces);
        },
        updateTask: (state, action) => {
            if (!state.currentWorkspace) return;

            const updatedTask = action.payload;
            const updatedProjects = state.currentWorkspace.projects.map((project) =>
                project.id === updatedTask.projectId
                    ? {
                        ...project,
                        tasks: project.tasks.map((task) =>
                            task.id === updatedTask.id ? updatedTask : task
                        ),
                        updatedAt: new Date().toISOString(),
                    }
                    : project
            );

            state.currentWorkspace = {
                ...state.currentWorkspace,
                projects: updatedProjects,
            };
            state.workspaces = state.workspaces.map((w) =>
                w.id === state.currentWorkspace.id ? state.currentWorkspace : w
            );
            persistWorkspaces(state.workspaces);
        },
        deleteTask: (state, action) => {
            if (!state.currentWorkspace) return;

            const taskIds = Array.isArray(action.payload) ? action.payload : [action.payload];
            const updatedProjects = state.currentWorkspace.projects.map((project) => ({
                ...project,
                tasks: (project.tasks || []).filter((task) => !taskIds.includes(task.id)),
                updatedAt: new Date().toISOString(),
            }));

            state.currentWorkspace = {
                ...state.currentWorkspace,
                projects: updatedProjects,
            };
            state.workspaces = state.workspaces.map((w) =>
                w.id === state.currentWorkspace.id ? state.currentWorkspace : w
            );
            persistWorkspaces(state.workspaces);
        }
    },
    extraReducers: (builder) => {
        // Create Workspace
        builder
            .addCase(createWorkspace.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createWorkspace.fulfilled, (state, action) => {
                state.loading = false;
                state.workspaces.push(action.payload);
                state.currentWorkspace = action.payload;
                localStorage.setItem("currentWorkspaceId", action.payload.id);
            })
            .addCase(createWorkspace.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });

        // Delete Workspace
        builder
            .addCase(deleteWorkspaceById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteWorkspaceById.fulfilled, (state, action) => {
                state.loading = false;
                state.workspaces = state.workspaces.filter((w) => w.id !== action.payload);
                // If deleted workspace was current, switch to first available
                if (state.currentWorkspace?.id === action.payload) {
                    state.currentWorkspace = state.workspaces[0] || null;
                }
                if (state.currentWorkspace) {
                    localStorage.setItem("currentWorkspaceId", state.currentWorkspace.id);
                } else {
                    localStorage.removeItem("currentWorkspaceId");
                }
            })
            .addCase(deleteWorkspaceById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });

        // Fetch Workspaces
        builder
            .addCase(fetchWorkspaces.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchWorkspaces.fulfilled, (state, action) => {
                state.loading = false;
                state.workspaces = action.payload;
                const savedWorkspaceId = localStorage.getItem("currentWorkspaceId");
                state.currentWorkspace =
                    action.payload.find((w) => w.id === savedWorkspaceId) ||
                    action.payload[0] ||
                    null;
                if (state.currentWorkspace) {
                    localStorage.setItem("currentWorkspaceId", state.currentWorkspace.id);
                } else {
                    localStorage.removeItem("currentWorkspaceId");
                }
            })
            .addCase(fetchWorkspaces.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });

        // Update Workspace
        builder
            .addCase(updateWorkspaceById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateWorkspaceById.fulfilled, (state, action) => {
                state.loading = false;
                state.workspaces = state.workspaces.map((w) =>
                    w.id === action.payload.id ? action.payload : w
                );
                if (state.currentWorkspace?.id === action.payload.id) {
                    state.currentWorkspace = action.payload;
                }
            })
            .addCase(updateWorkspaceById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const { setWorkspaces, setCurrentWorkspace, addWorkspace, updateWorkspace, addWorkspaceMember, deleteWorkspace, addProject, updateProject, deleteProject, addProjectMember, addTask, updateTask, deleteTask } = workspaceSlice.actions;
export default workspaceSlice.reducer;
