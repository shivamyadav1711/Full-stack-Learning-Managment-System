import { Note } from "../models/note.model.js";

// ================= CREATE NOTE =================

export const createNote = async (
  req,
  res
) => {
  try {

    const { courseId, lectureId, content } =
      req.body;

    const note = await Note.create({
      user: req.user.id,
      course: courseId,
      lecture: lectureId,
      content,
    });

    return res.status(201).json({
      success: true,
      data: note,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Failed to create note",
    });

  }
};

// ================= GET NOTES =================

export const getLectureNotes = async (
  req,
  res
) => {
  try {

    const { lectureId } = req.params;

    const notes = await Note.find({
      lecture: lectureId,
      user: req.user.id,
    }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      data: notes,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch notes",
    });

  }
};

// ================= DELETE NOTE =================

export const deleteNote = async (
  req,
  res
) => {
  try {

    const { noteId } = req.params;

    await Note.findByIdAndDelete(
      noteId
    );

    return res.status(200).json({
      success: true,
      message: "Note deleted",
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete note",
    });

  }
};