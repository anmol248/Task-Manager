# Task Manager (MERN)

A Kanban-style task management system. Create tasks with priority and due date, move them across To Do / In Progress / Done, search, filter by priority, and see overdue tasks at a glance.

## Requirements
Node.js 18+ and MongoDB (local, or a MongoDB Atlas connection string).

## Run
Terminal 1 (backend):
    cd server
    npm install
    npm run dev          # http://localhost:5000

Terminal 2 (frontend):
    cd client
    npm install
    npm run dev          # http://localhost:5173

## MongoDB Atlas tips
- Database name goes after the last "/" in MONGO_URI (e.g. /task_manager). No spaces.
- If your password contains "@", write it as %40.
- In Atlas > Network Access, add your IP address.

## API
| Method | Endpoint          | Purpose                                 |
|--------|-------------------|-----------------------------------------|
| GET    | /api/tasks        | List (?priority=High&search=report)     |
| GET    | /api/tasks/stats  | Counts: to do, in progress, done, overdue |
| POST   | /api/tasks        | Create                                  |
| PUT    | /api/tasks/:id    | Update (edit or change status)          |
| DELETE | /api/tasks/:id    | Delete                                  |
