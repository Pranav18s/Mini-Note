import express from "express";
import {
  createNote,
  deleteNote,
  getNoteStats,
  getNotes,
  updateNote,
} from "../controllers/notes.controller.js";

const router = express.Router();

router.get("/stats", getNoteStats);
router.get("/", getNotes);
router.post("/", createNote);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);

export default router;
