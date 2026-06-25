import { useEffect, useMemo, useRef, useState } from 'react';
import { pickAssignee } from './lib/smartAssign';

const initialTasks = [
  {
    id: 'task-1',
    title: 'Refine onboarding copy',
    description: 'Tighten the first-run messaging and remove friction from the welcome flow.',
    priority: 'High',
    status: 'todo',
    assignee: null,
    isLoading: false,
  },
  {
    id: 'task-2',
    title: 'Ship analytics dashboard',
    description: 'Launch the new overview card set for the executive summary view.',
    priority: 'Medium',
    status: 'in_progress',
    assignee: 'Mina',
    isLoading: false,
  },
  {
    id: 'task-3',
    title: 'Polish dark mode palette',
    description: 'Tune contrast and spacing for a more premium feel in the UI.',
    priority: 'Low',
    status: 'done',
    assignee: 'Ari',
    isLoading: false,
  },
  {
    id: 'task-4',
    title: 'Prepare launch checklist',
    description: 'Bundle the rollout notes and final QA items for the demo.',
    priority: 'Medium',
    status: 'todo',
    assignee: null,
    isLoading: false,
  },
];

const priorityClasses = {
  High: 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/40',
  Medium: 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/40',
  Low: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/40',
};

function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const timeoutRefs = useRef(new Map());
  const pendingAssignmentsRef = useRef(new Set());

  const todoTasks = useMemo(() => tasks.filter((task) => task.status === 'todo'), [tasks]);
  const inProgressTasks = useMemo(() => tasks.filter((task) => task.status === 'in_progress'), [tasks]);
  const doneTasks = useMemo(() => tasks.filter((task) => task.status === 'done'), [tasks]);

  useEffect(() => {
    return () => {
      timeoutRefs.current.forEach((timeoutId) => {
        window.clearTimeout(timeoutId);
      });
      timeoutRefs.current.clear();
      pendingAssignmentsRef.current.clear();
    };
  }, []);

  const handleMove = (taskId, nextStatus) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId && task.status !== nextStatus ? { ...task, status: nextStatus } : task)),
    );
  };

  const handleAssign = (taskId) => {
    const targetTask = tasks.find((task) => task.id === taskId);
    if (!targetTask || targetTask.isLoading || pendingAssignmentsRef.current.has(taskId)) {
      return;
    }

    pendingAssignmentsRef.current.add(taskId);

    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId ? { ...task, isLoading: true } : task)),
    );

    const previousTimeoutId = timeoutRefs.current.get(taskId);
    if (previousTimeoutId !== undefined) {
      window.clearTimeout(previousTimeoutId);
    }

    const pendingTimeoutId = window.setTimeout(() => {
      const suggestedAssignee = pickAssignee(targetTask.title);
      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === taskId ? { ...task, assignee: suggestedAssignee, isLoading: false } : task,
        ),
      );
      pendingAssignmentsRef.current.delete(taskId);
      timeoutRefs.current.delete(taskId);
    }, 1000);

    timeoutRefs.current.set(taskId, pendingTimeoutId);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-col px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-cyan-400">Smart Kanban Board</p>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Move work forward with calm focus and AI-assisted ownership.</h1>
            </div>
            <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-200">
              <div className="font-medium">MVP mode</div>
              <div className="mt-1 text-cyan-100/80">Single source of truth • per-card loading • safe fallback</div>
            </div>
          </div>
        </header>

        <main className="grid gap-4 xl:grid-cols-3">
          <Column title="To Do" tasks={todoTasks} onMove={handleMove} onAssign={handleAssign} />
          <Column title="In Progress" tasks={inProgressTasks} onMove={handleMove} onAssign={handleAssign} />
          <Column title="Done" tasks={doneTasks} onMove={handleMove} onAssign={handleAssign} />
        </main>
      </div>
    </div>
  );
}

function Column({ title, tasks, onMove, onAssign }) {
  return (
    <section className="rounded-3xl border border-slate-800/80 bg-slate-900/70 p-4 shadow-lg shadow-slate-950/30">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <span className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300">{tasks.length}</span>
      </div>
      <div className="space-y-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onMove={onMove} onAssign={onAssign} />
        ))}
      </div>
    </section>
  );
}

function TaskCard({ task, onMove, onAssign }) {
  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 shadow-sm shadow-slate-950/40">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white">{task.title}</h3>
          <p className="mt-1 text-sm leading-6 text-slate-400">{task.description}</p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${priorityClasses[task.priority]}`}>
          {task.priority}
        </span>
      </div>

      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="text-slate-400">Owner</span>
        <span className="font-medium text-slate-200">{task.assignee ?? 'Unassigned'}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => onMove(task.id, task.status === 'todo' ? 'in_progress' : task.status === 'in_progress' ? 'done' : 'todo')}
          className="rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-cyan-500/60 hover:text-white"
        >
          Move to {task.status === 'todo' ? 'In Progress' : task.status === 'in_progress' ? 'Done' : 'To Do'}
        </button>
        <button
          onClick={() => onAssign(task.id)}
          disabled={task.isLoading}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500/90 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-cyan-500/40"
        >
          {task.isLoading ? (
            <>
              <span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
              Assigning...
            </>
          ) : (
            'AI Smart Assign'
          )}
        </button>
      </div>
    </article>
  );
}

export default App;
