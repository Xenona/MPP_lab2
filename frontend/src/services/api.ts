import type { Task, TaskFilter, TimeFilter, Status } from '../types';

const API_BASE = 'http://localhost:4000/api/tasks';

export async function getTasks(filter: TaskFilter = 'all', timeFilter: TimeFilter = 'any'): Promise<Task[]> {
    const params = new URLSearchParams({ filter, time: timeFilter });
    const response = await fetch(`${API_BASE}?${params.toString()}`);
    if (!response.ok) throw new Error('Failed to fetch tasks');
    return response.json();
}

export async function getTask(id: string): Promise<Task> {
    const response = await fetch(`${API_BASE}/${id}`);
    if (!response.ok) throw new Error('Task not found');
    return response.json();
}

export async function createTask(data: { title: string; description?: string; dueDate?: string; status?: Status }): Promise<Task> {
    const response = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create task');
    }
    return response.json();
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const response = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
    });
    if (!response.ok) throw new Error('Failed to update task');
    return response.json();
}

export async function deleteTask(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to delete task');
}

export async function addAttachment(taskId: string, file: File): Promise<void> {
    const formData = new FormData();
    formData.append('attachment', file);
    const response = await fetch(`${API_BASE}/${taskId}/attachments`, {
        method: 'POST',
        body: formData,
    });
    if (!response.ok) throw new Error('Failed to add attachment');
}

export async function deleteAttachment(taskId: string, filename: string): Promise<void> {
    const response = await fetch(`${API_BASE}/${taskId}/attachments/${filename}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to delete attachment');
}

export function getAttachmentUrl(filename: string): string {
    return `http://localhost:4000/uploads/${filename}`;
}