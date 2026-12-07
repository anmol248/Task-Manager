const express = require("express");
const Task = require("../models/Task");
const router = express.Router();

// READ all (optional ?priority= & ?search=)
router.get("/", async (req, res) => {
  try {
    const { priority, search } = req.query;
    const filter = {};
    if (priority && priority !== "All") filter.priority = priority;
    if (search) filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Stats: counts per status + overdue
router.get("/stats", async (req, res) => {
  try {
    const [todo, inProgress, done, overdue] = await Promise.all([
      Task.countDocuments({ status: "To Do" }),
      Task.countDocuments({ status: "In Progress" }),
      Task.countDocuments({ status: "Done" }),
      Task.countDocuments({ status: { $ne: "Done" }, dueDate: { $lt: new Date(new Date().setHours(0, 0, 0, 0)) } }),
    ]);
    res.json({ todo, inProgress, done, overdue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE
router.post("/", async (req, res) => {
  try {
    res.status(201).json(await Task.create(req.body));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// UPDATE
router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
