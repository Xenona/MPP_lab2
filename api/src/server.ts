import express from 'express';
import path from 'path';
import apiTasks from './routes/apiTasks';
import { uploadsPathExport } from './utils/storage';
import cors from 'cors';

const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 4000;

const corsOptions = {
    origin: 'http://localhost:3000',
}

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.resolve(uploadsPathExport)));

app.use('/api/tasks', apiTasks);

app.listen(port, () => console.log(`API server listening on http://localhost:${port}`));
