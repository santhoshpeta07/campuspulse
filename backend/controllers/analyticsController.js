const Issue = require("../models/Issue");

async function getAnalytics(req, res) {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    const total = await Issue.countDocuments();
    const resolved = await Issue.countDocuments({ status: "Resolved" });
    const pending = await Issue.countDocuments({ status: { $ne: "Resolved" } });

    const categories = await Issue.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const priorities = await Issue.aggregate([
      { $group: { _id: "$priority", count: { $sum: 1 } } }
    ]);

    res.json({
      total,
      resolved,
      pending,
      resolutionRate: total ? Math.round((resolved / total) * 100) : 0,
      categories,
      priorities
    });
  } catch (error) {
    res.status(500).json({
      message: "Analytics unavailable",
      error: error.message
    });
  }
}

module.exports = { getAnalytics };