import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import TaskList from './components/TaskList';
import EditTask from './components/EditTask';

const App: React.FC = () => {
    return (
        <div className="container">
            <h1>Task Manager</h1>
            <Router>
                <Routes>
                    <Route path="/" element={<TaskList />} />
                    <Route path="/tasks/:id/edit" element={<EditTask />} />
                </Routes>
            </Router>
        </div>
    );
};

export default App;