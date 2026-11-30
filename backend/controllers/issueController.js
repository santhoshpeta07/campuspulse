const Issue = require("../models/Issue");

// POST /api/issues - student creates a complaint
async function createIssue(req, res) {
  try {
    const { title, description, category, priority } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        message: "Title and description are required"
      });
    }

    const issue = await Issue.create({
      title,
      description,
      category,
      priority,
      reporter: req.user.id,
      history: [{ status: "Submitted" }]
    });

    res.status(201).json({
      message: "Issue submitted successfully",
      issue
    });
  } catch (error) {
    res.status(400).json({
      message: "Could not create issue",
      error: error.message
    });
  }
}

// GET /api/issues - list issues (student sees own, admin sees all) with filters
async function listIssues(req, res) {
  try {
    const { status, category, search } = req.query;
    const filter = {};

    if (req.user.role !== "admin") {
      filter.reporter = req.user.id;
    }

    if (status) filter.status = status;
    if (category) filter.category = category;

    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    const issues = await Issue.find(filter)
      .populate("reporter", "name email")
      .sort({ createdAt: -1 });

    res.json(issues);
  } catch (error) {
    res.status(500).json({
      message: "Could not fetch issues",
      error: error.message
    });
  }
}

// PATCH /api/issues/:id/status - admin updates status
async function updateStatus(req, res) {
  try {
    const allowed = ["Submitted", "Under Review", "In Progress", "Resolved"];
    const { status } = req.body;

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: "Issue not found" });
    }

    issue.status = status;
    issue.history.push({ status });
    await issue.save();

    res.json({
      message: "Issue status updated",
      issue
    });
  } catch (error) {
    res.status(400).json({
      message: "Could not update issue",
      error: error.message
    });
  }
}

module.exports = { createIssue, listIssues, updateStatus };