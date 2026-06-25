const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: [true, 'Student ID is required']
    },
    subject: {
        type: String,
        required: [true, 'Subject is required'],
        trim: true
    },
    marks: {
        type: Number,
        required: [true, 'Marks are required'],
        min: [0, 'Marks cannot be less than 0'],
        max: [100, 'Marks cannot exceed 100']
    },
    semester: {
        type: Number,
        required: [true, 'Semester is required'],
        min: 1,
        max: 8
    },
    department: {
        type: String,
        required: true
    },
    year: {
        type: String,
        required: true
    },
    examType: {
        type: String,
        enum: ['Midterm', 'Final', 'Quiz', 'Assignment'],
        default: 'Final'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Marks', marksSchema);