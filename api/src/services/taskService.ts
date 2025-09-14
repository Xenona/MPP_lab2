import { v4 as uuidv4 } from 'uuid';
import { Task, Attachment } from '../models/task';

export type TimeFilter = 'any' | 'overdue' | 'today' | 'week' | 'month';
export type TaskFilter = 'all' | 'active' | 'completed';

export class TaskService {
    private tasks: Task[] = [];

    getAllTasks(filter: TaskFilter = 'all', timeFilter: TimeFilter = 'any'): Task[] {
        let result = this.tasks.slice();

        if (filter === 'active') result = result.filter(t => t.status !== 'done');
        if (filter === 'completed') result = result.filter(t => t.status === 'done');

        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const endOfToday = new Date(startOfToday);
        endOfToday.setDate(endOfToday.getDate() + 1);

        if (timeFilter && timeFilter !== 'any') {
            result = result.filter(task => {
                if (!task.dueDate) return false;
                const d = new Date(task.dueDate);
                switch (timeFilter) {
                    case 'overdue': return d < startOfToday;
                    case 'today': return d >= startOfToday && d < endOfToday;
                    case 'week': {
                        const end = new Date(startOfToday); end.setDate(end.getDate() + 7);
                        return d >= startOfToday && d < end;
                    }
                    case 'month': {
                        const end = new Date(startOfToday); end.setMonth(end.getMonth() + 1);
                        return d >= startOfToday && d < end;
                    }
                    default: return true;
                }
            });
        }

        return result;
    }

    getTaskById(id: string): Task | undefined {
        return this.tasks.find(t => t.id === id);
    }

    createTask(data: Omit<Task, 'id' | 'attachments'>): Task {
        const newTask: Task = { id: uuidv4(), attachments: [], ...data };
        this.tasks.push(newTask);
        return newTask;
    }

    updateTask(id: string, updates: Partial<Omit<Task, 'id'>>): Task | undefined {
        const idx = this.tasks.findIndex(t => t.id === id);
        if (idx === -1) return undefined;
        this.tasks[idx] = { ...this.tasks[idx], ...updates };
        return this.tasks[idx];
    }

    deleteTask(id: string): boolean {
        const before = this.tasks.length;
        this.tasks = this.tasks.filter(t => t.id !== id);
        return this.tasks.length !== before;
    }

    addAttachment(taskId: string, att: Attachment): boolean {
        const t = this.getTaskById(taskId);
        if (!t) return false;
        t.attachments.push(att);
        return true;
    }

    deleteAttachment(taskId: string, filename: string): boolean {
        const t = this.getTaskById(taskId);
        if (!t) return false;
        const before = t.attachments.length;
        t.attachments = t.attachments.filter(a => a.filename !== filename);
        return t.attachments.length !== before;
    }
}
