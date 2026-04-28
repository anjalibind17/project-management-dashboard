import { useEffect, useState } from 'react';
import { CheckSquareIcon, ChevronDownIcon, ChevronRightIcon, MoreVerticalIcon, TrashIcon } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { deleteTask } from '../features/workspaceSlice';

function MyTasksSidebar() {

    const dispatch = useDispatch();
    const { currentWorkspace } = useSelector((state) => state.workspace);
    const { user } = useSelector((state) => state.auth);
    const [showMyTasks, setShowMyTasks] = useState(false);
    const [myTasks, setMyTasks] = useState([]);
    const [openMenuTaskId, setOpenMenuTaskId] = useState(null);

    const toggleMyTasks = () => setShowMyTasks(prev => !prev);

    const getTaskStatusColor = (status) => {
        switch (status) {
            case 'DONE':
                return 'bg-green-500';
            case 'IN_PROGRESS':
                return 'bg-yellow-500';
            case 'TODO':
                return 'bg-gray-500 dark:bg-zinc-500';
            default:
                return 'bg-gray-400 dark:bg-zinc-400';
        }
    };

    const handleDeleteTask = (taskId) => {
        dispatch(deleteTask([taskId]));
        setOpenMenuTaskId(null);
        toast.success("Task deleted successfully");
    };

    useEffect(() => {
        const userId = user?.id || '';

        if (!userId || !currentWorkspace) {
            setMyTasks([]);
            return;
        }

        const currentWorkspaceTasks = currentWorkspace.projects.flatMap((project) => {
            return project.tasks.filter((task) => task?.assignee?.id === userId);
        });

        setMyTasks(currentWorkspaceTasks);
    }, [currentWorkspace, user?.id])

    return (
        <div className="mt-6 px-3">
            <div onClick={toggleMyTasks} className="flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-zinc-800" >
                <div className="flex items-center gap-2">
                    <CheckSquareIcon className="w-4 h-4 text-gray-500 dark:text-zinc-400" />
                    <h3 className="text-sm font-medium text-gray-700 dark:text-zinc-300">My Tasks</h3>
                    <span className="bg-gray-200 dark:bg-zinc-700 text-gray-700 dark:text-zinc-300 text-xs px-2 py-0.5 rounded">
                        {myTasks.length}
                    </span>
                </div>
                {showMyTasks ? (
                    <ChevronDownIcon className="w-4 h-4 text-gray-500 dark:text-zinc-400" />
                ) : (
                    <ChevronRightIcon className="w-4 h-4 text-gray-500 dark:text-zinc-400" />
                )}
            </div>

            {showMyTasks && (
                <div className="mt-2 pl-2">
                    <div className="space-y-1">
                        {myTasks.length === 0 ? (
                            <div className="px-3 py-2 text-xs text-gray-500 dark:text-zinc-500 text-center">
                                No tasks assigned
                            </div>
                        ) : (
                            myTasks.map((task, index) => (
                                <div key={index} className="relative group rounded-lg transition-all duration-200 text-gray-700 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-800 hover:text-black dark:hover:text-white">
                                    <Link to={`/taskDetails?projectId=${task.projectId}&taskId=${task.id}`} className="block pr-8">
                                        <div className="flex items-center gap-2 px-3 py-2 w-full min-w-0">
                                            <div className={`w-2 h-2 rounded-full ${getTaskStatusColor(task.status)} flex-shrink-0`} />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-medium truncate">
                                                    {task.title}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-zinc-500 lowercase">
                                                    {task.status.replace('_', ' ')}
                                                </p>
                                            </div>
                                        </div>
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setOpenMenuTaskId(openMenuTaskId === task.id ? null : task.id);
                                        }}
                                        className="absolute right-1 top-1/2 -translate-y-1/2 size-7 flex items-center justify-center rounded text-gray-500 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-700 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                                        title="Task actions"
                                    >
                                        <MoreVerticalIcon className="size-4" />
                                    </button>

                                    {openMenuTaskId === task.id && (
                                        <div className="absolute right-1 top-8 z-30 w-28 rounded border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-lg py-1">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    handleDeleteTask(task.id);
                                                }}
                                                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                                            >
                                                <TrashIcon className="size-3.5" />
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default MyTasksSidebar;
