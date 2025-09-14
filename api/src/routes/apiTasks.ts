import express from 'express';
import {TaskFilter, TaskService, TimeFilter} from '../services/taskService';
import {upload, uploadsPathExport} from '../utils/storage';
import path from "path";
import fs from "fs";

const router = express.Router();
const taskService = new TaskService();

router.get('/', (req, res) => {
    const filter = (req.query.filter as TaskFilter) ?? 'all';
    const timeFilter = (req.query.time as TimeFilter) ?? 'any';
    const tasks = taskService.getAllTasks(filter, timeFilter);
    res.status(200).json(tasks);
});

router.post('/', (req, res) => {
    const { title, description, dueDate, status } = req.body;
    if (!title) {
        return res.status(400).json({ error: 'Title is required' });
    }
    const newTask = taskService.createTask({
        title,
        description,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        status: status || 'todo'
    });
    res.status(201).json(newTask);
});

router.get('/:id', (req, res) => {
    const task = taskService.getTaskById(req.params.id);
    if (!task) {
        return res.status(404).json({ error: 'Task not found' });
    }
    res.status(200).json(task);
});

router.put('/:id', (req, res) => {
    const { title, description, dueDate, status } = req.body;
    const updatedTask = taskService.updateTask(req.params.id, {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        status
    });

    if (!updatedTask) {
        return res.status(404).json({ error: 'Task not found' });
    }

    res.status(200).json(updatedTask);
});

router.delete('/:id', (req, res) => {
    const deleted = taskService.deleteTask(req.params.id);
    if (!deleted) {
        return res.status(404).json({ error: 'Task not found' });
    }
    res.status(204).send(); 
});

router.post('/:id/attachments', upload.single('attachment'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    const added = taskService.addAttachment(req.params.id, {
        filename: req.file.filename,
        originalName: req.file.originalname
    });

    if (!added) {
        return res.status(404).json({ error: 'Task not found' });
    }

    res.status(201).json({ message: 'Attachment added' });
});

router.get('/:id/attachments/:filename', (req, res) => {
    const filePath = path.resolve(uploadsPathExport, req.params.filename);
    if (fs.existsSync(filePath)) {
        return res.download(filePath);
    } else {
        return res.status(404).json({ error: 'File not found' });
    }
});

router.delete('/:id/attachments/:filename', (req, res) => {
    const filePath = path.resolve(uploadsPathExport, req.params.filename);
    if (fs.existsSync(filePath)) {
        try {
            fs.unlinkSync(filePath);
        } catch (e) {
            console.error('Failed to remove file', filePath, e);
            return res.status(500).json({ error: 'Failed to delete file' });
        }
    }

    const deleted = taskService.deleteAttachment(req.params.id, req.params.filename);
    if (!deleted) {
        return res.status(404).json({ error: 'Attachment not found' });
    }
    res.status(204).send();
});

export default router;
