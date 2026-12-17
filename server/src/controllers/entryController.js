const mongoose = require("mongoose");
const ErrorEntry = require("../models/ErrorEntry");

const VALID_STATUSES = new Set(["Solved", "Not solved"]);
const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function sendError(res, error) {
  if (
    error instanceof mongoose.Error.ValidationError ||
    error instanceof mongoose.Error.CastError
  ) {
    return res.status(400).json({ message: "Invalid entry data." });
  }

  return res.status(500).json({ message: "Something went wrong. Please try again." });
}

function getEntryFields(body) {
  if (
    typeof body.errorMessage !== "string" ||
    !body.errorMessage.trim() ||
    typeof body.technology !== "string" ||
    !body.technology.trim()
  ) {
    return { error: "errorMessage and technology are required." };
  }

  if (body.status !== undefined && !VALID_STATUSES.has(body.status)) {
    return { error: 'status must be "Solved" or "Not solved".' };
  }

  const fields = {
    errorMessage: body.errorMessage.trim(),
    technology: body.technology.trim(),
  };

  for (const field of ["status", "explanation", "tags"]) {
    if (body[field] !== undefined) fields[field] = body[field];
  }

  return { fields };
}

const createEntry = async (req, res) => {
  try {
    const { error, fields } = getEntryFields(req.body || {});
    if (error) return res.status(400).json({ message: error });

    const entry = await ErrorEntry.create({ ...fields, userId: req.userId });
    return res.status(201).json(entry);
  } catch (error) {
    return sendError(res, error);
  }
};

const listEntries = async (req, res) => {
  try {
    const { search, technology, status } = req.query;

    if (
      (search !== undefined && typeof search !== "string") ||
      (technology !== undefined && typeof technology !== "string") ||
      (status !== undefined && typeof status !== "string")
    ) {
      return res.status(400).json({ message: "Query parameters must be strings." });
    }

    if (status !== undefined && !VALID_STATUSES.has(status)) {
      return res.status(400).json({ message: 'status must be "Solved" or "Not solved".' });
    }

    const filter = { userId: req.userId };

    if (technology?.trim()) filter.technology = technology.trim();
    if (status !== undefined) filter.status = status;

    if (search?.trim()) {
      const searchPattern = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [
        { errorMessage: searchPattern },
        { technology: searchPattern },
      ];
    }

    const entries = await ErrorEntry.find(filter).sort({ createdAt: -1 });
    return res.json(entries);
  } catch (error) {
    return sendError(res, error);
  }
};

const getEntry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_PATTERN.test(id)) {
      return res.status(400).json({ message: "Invalid entry ID." });
    }

    const entry = await ErrorEntry.findOne({ _id: id, userId: req.userId });
    if (!entry) return res.status(404).json({ message: "Entry not found." });

    return res.json(entry);
  } catch (error) {
    return sendError(res, error);
  }
};

const updateEntry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_PATTERN.test(id)) {
      return res.status(400).json({ message: "Invalid entry ID." });
    }

    const { error, fields } = getEntryFields(req.body || {});
    if (error) return res.status(400).json({ message: error });

    const entry = await ErrorEntry.findOneAndUpdate(
      { _id: id, userId: req.userId },
      fields,
      { new: true, runValidators: true }
    );

    if (!entry) return res.status(404).json({ message: "Entry not found." });
    return res.json(entry);
  } catch (error) {
    return sendError(res, error);
  }
};

const deleteEntry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!OBJECT_ID_PATTERN.test(id)) {
      return res.status(400).json({ message: "Invalid entry ID." });
    }

    const entry = await ErrorEntry.findOneAndDelete({ _id: id, userId: req.userId });
    if (!entry) return res.status(404).json({ message: "Entry not found." });

    return res.json({ message: "Entry deleted successfully." });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports = { createEntry, listEntries, getEntry, updateEntry, deleteEntry };