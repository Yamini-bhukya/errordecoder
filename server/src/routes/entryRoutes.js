const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
  createEntry,
  listEntries,
  getEntry,
  updateEntry,
  deleteEntry,
} = require("../controllers/entryController");

const router = express.Router();

router.use(authMiddleware);
router.post("/", createEntry);
router.get("/", listEntries);
router.get("/:id", getEntry);
router.put("/:id", updateEntry);
router.delete("/:id", deleteEntry);

module.exports = router;