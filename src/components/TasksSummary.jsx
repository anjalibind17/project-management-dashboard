import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarIcon, Clock, AlertTriangle, User } from "lucide-react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { format } from "date-fns";

const formatTaskDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return format(parsedDate, "dd MMM yyyy");
};

export default function TasksSummary() {
    const { currentWorkspace } = useSelector((state) => state.workspace);
    const { user } = useSelector((state) => state.auth);
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const interval = setInterval(() => setNow(new Date()), 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    const tasks = useMemo(
        () => currentWorkspace?.projects?.flatMap((project) => project.tasks || []) || [],
        [currentWorkspace]
    );

    const myTasks = tasks.filter((task) =>
        task.assigneeId === user?.id || task.assignee?.email === user?.email
    );
    const overdueTasks = tasks.filter(
        (task) => task.due_date && new Date(task.due_date) < now && task.status !== "DONE"
    );
    const inProgressTasks = tasks.filter((task) => task.status === "IN_PROGRESS");

    const summaryCards = [
        {
            title: "My Tasks",
            count: myTasks.length,
            icon: User,
            color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400",
            items: myTasks.slice(0, 3),
        },
        {
            title: "Overdue",
            count: overdueTasks.length,
            icon: AlertTriangle,
            color: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400",
            items: overdueTasks.slice(0, 3),
        },
        {
            title: "In Progress",
            count: inProgressTasks.length,
            icon: Clock,
            color: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400",
            items: inProgressTasks.slice(0, 3),
        },
    ];

    return (
        <div className="space-y-6">
            {summaryCards.map((card) => (
                <div key={card.title} className="bg-white dark:bg-zinc-950 dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 rounded-lg overflow-hidden">
                    <div className="border-b border-zinc-200 dark:border-zinc-800 p-4 pb-3">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
                                <card.icon className="w-4 h-4 text-gray-500 dark:text-zinc-400" />
                            </div>
                            <div className="flex items-center justify-between flex-1">
                                <h3 className="text-sm font-medium text-gray-800 dark:text-white">{card.title}</h3>
                                <span className={`inline-block mt-1 px-2 py-1 rounded text-xs font-semibold ${card.color}`}>
                                    {card.count}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="p-4">
                        {card.items.length === 0 ? (
                            <p className="text-sm text-gray-500 dark:text-zinc-400 text-center py-4">
                                No {card.title.toLowerCase()}
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {card.items.map((task) => (
                                    <Link
                                        key={task.id}
                                        to={`/taskDetails?projectId=${task.projectId}&taskId=${task.id}`}
                                        className="block p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h4 className="text-sm font-medium text-gray-800 dark:text-white truncate">
                                                    {task.title}
                                                </h4>
                                                <p className="text-xs text-gray-600 dark:text-zinc-400 capitalize mt-1">
                                                    {task.type} &bull; {task.priority} Priority
                                                </p>
                                                {task.assignee?.name && (
                                                    <p className="text-xs text-gray-500 dark:text-zinc-500 mt-1 truncate">
                                                        {task.assignee.name}
                                                    </p>
                                                )}
                                            </div>
                                            <span className="px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-[10px] uppercase flex-shrink-0">
                                                {task.status?.replace("_", " ")}
                                            </span>
                                        </div>
                                        {task.due_date && (
                                            <div className="flex items-center gap-1 mt-2 text-xs text-gray-500 dark:text-zinc-500">
                                                <CalendarIcon className="size-3" />
                                                Due {formatTaskDate(task.due_date)}
                                            </div>
                                        )}
                                    </Link>
                                ))}
                                {card.count > 3 && (
                                    <button className="flex items-center justify-center w-full text-sm text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-white mt-2">
                                        View {card.count - 3} more <ArrowRight className="w-3 h-3 ml-2" />
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
