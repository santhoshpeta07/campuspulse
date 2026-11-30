const express = require("express");
const router = express.Router();

const { createIssue, listIssues, updateStatus } = require("../controllers/issueController");
const authenticate = require("../middleware/auth");

router.post("/", authenticate, createIssue);
router.get("/", authenticate, listIssues);
router.patch("/:id/status", authenticate, updateStatus);

module.exports = router;