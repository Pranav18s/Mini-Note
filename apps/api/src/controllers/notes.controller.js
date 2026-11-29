import mongoose from "mongoose";
import Note from "../models/Note.js";

export async function getNotes(req, res, next) {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: notes });
  } catch (error) { next(error); }
}

export async function getNoteStats(req, res, next) {
  try {
    const [summary, monthly] = await Promise.all([
      Note.aggregate([
        {
          $group: {
            _id: null,
            totalNotes: { $sum: 1 },
            totalCharacters: { $sum: { $strLenCP: "$content" } },
            averageCharacters: { $avg: { $strLenCP: "$content" } },
            latestCreated: { $max: "$createdAt" },
          },
        },
        {
          $project: {
            _id: 0,
            totalNotes: 1,
            totalCharacters: 1,
            averageCharacters: { $round: ["$averageCharacters", 0] },
            latestCreated: 1,
          },
        },
      ]),
      Note.aggregate([
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            notesCreated: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": -1, "_id.month": -1 } },
        { $limit: 12 },
        {
          $project: {
            _id: 0,
            year: "$_id.year",
            month: "$_id.month",
            notesCreated: 1,
          },
        },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        summary: summary[0] || {
          totalNotes: 0,
          totalCharacters: 0,
          averageCharacters: 0,
          latestCreated: null,
        },
        monthly,
      },
    });
  } catch (error) { next(error); }
}

export async function createNote(req, res, next) {
  try {
    const { title, content } = req.body ?? {};
    if (typeof title !== "string" || !title.trim()) return res.status(400).json({ success: false, message: "A valid title is required" });
    if (typeof content !== "string" || !content.trim()) return res.status(400).json({ success: false, message: "Note content is required" });
    const note = await Note.create({ title: title.trim(), content: content.trim() });
    res.status(201).json({ success: true, message: "Note created successfully", data: note });
  } catch (error) { next(error); }
}

export async function updateNote(req, res, next) {
  try {
    const { id } = req.params;
    const { title, content } = req.body ?? {};
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: "Invalid note ID" });
    if (typeof title !== "string" || !title.trim()) return res.status(400).json({ success: false, message: "A valid title is required" });
    if (typeof content !== "string" || !content.trim()) return res.status(400).json({ success: false, message: "Note content is required" });
    const note = await Note.findByIdAndUpdate(id, { title: title.trim(), content: content.trim() }, { new: true, runValidators: true });
    if (!note) return res.status(404).json({ success: false, message: "Note not found" });
    res.status(200).json({ success: true, message: "Note updated successfully", data: note });
  } catch (error) { next(error); }
}

export async function deleteNote(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: "Invalid note ID" });
    const note = await Note.findByIdAndDelete(id);
    if (!note) return res.status(404).json({ success: false, message: "Note not found" });
    res.status(200).json({ success: true, message: "Note deleted successfully", data: note });
  } catch (error) { next(error); }
}
