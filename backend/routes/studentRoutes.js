const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const {
    createStudent,
    getStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    getStats
} = require('../controllers/students');

// Public routes
router.get('/stats', getStats);
router.get('/', getStudents);
router.get('/:id', getStudentById);

// Protected routes
router.post('/', upload.single('photo'), createStudent);
router.put('/:id', upload.single('photo'), updateStudent);
router.delete('/:id', deleteStudent);

module.exports = router;