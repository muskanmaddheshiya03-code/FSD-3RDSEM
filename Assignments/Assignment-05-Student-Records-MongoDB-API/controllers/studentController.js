const mongoose = require('mongoose');
const Student = require('../models/Student');

// POST /students - Add a new student record (201 Created)
const createStudent = async (req, res) => {
  try {
    const student = await Student.create(req.body);
    return res.status(201).json({
      success: true,
      message: 'Student record created successfully.',
      data: student,
    });
  } catch (err) {
    // Handle duplicate email error (MongoDB code 11000)
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: `Email "${req.body.email}" is already registered.`,
      });
    }
    return res.status(400).json({ success: false, message: err.message });
  }
};

// GET /students - Get all students (with optional ?minAge=20)
const getAllStudents = async (req, res) => {
  try {
    const filter = {};
    if (req.query.minAge !== undefined) {
      const minAge = Number(req.query.minAge);
      if (Number.isNaN(minAge)) {
        return res.status(400).json({ success: false, message: 'minAge must be a valid number.' });
      }
      filter.age = { $gte: minAge };
    }
    const students = await Student.find(filter).sort({ enrollmentDate: -1 });
    return res.status(200).json({ success: true, count: students.length, data: students });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /students/:id - Fetch a student by ID (404 if not found)
const getStudentById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB ObjectId.' });
    }
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }
    return res.status(200).json({ success: true, data: student });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /students/:id - Update a student's age or details using $set
const updateStudent = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB ObjectId.' });
    }
    const updated = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }
    return res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: updated,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Duplicate email not allowed.' });
    }
    return res.status(400).json({ success: false, message: err.message });
  }
};

// DELETE /students/:id - Delete a student from the database
const deleteStudent = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB ObjectId.' });
    }
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }
    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
      data: deleted,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
