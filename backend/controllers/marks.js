const Marks = require('../models/Marks');
const Student = require('../models/Student');

// Add Marks
exports.addMarks = async (req, res) => {
    try {
        const { studentId, subject, marks, semester, examType } = req.body;

        const student = await Student.findById(studentId);
        if (!student) {
            return res.status(404).json({ 
                success: false,
                message: 'Student not found' 
            });
        }

        const existing = await Marks.findOne({
            studentId,
            subject,
            semester: semester || student.semester,
            examType: examType || 'Final'
        });

        if (existing) {
            existing.marks = marks;
            await existing.save();
            return res.json({
                success: true,
                message: 'Marks updated successfully',
                data: existing
            });
        }

        const mark = new Marks({
            studentId,
            subject,
            marks: parseInt(marks),
            semester: semester || student.semester,
            department: student.department,
            year: student.year,
            examType: examType || 'Final'
        });

        await mark.save();

        res.status(201).json({
            success: true,
            message: 'Marks added successfully',
            data: mark
        });
    } catch (error) {
        console.error('Add marks error:', error);
        res.status(500).json({ 
            message: 'Server error adding marks',
            error: error.message 
        });
    }
};

// Get Marks
exports.getMarks = async (req, res) => {
    try {
        const { studentId, department, semester, subject } = req.query;
        
        let filter = {};
        if (studentId) filter.studentId = studentId;
        if (department) filter.department = department;
        if (semester) filter.semester = parseInt(semester);
        if (subject) filter.subject = { $regex: subject, $options: 'i' };

        const marks = await Marks.find(filter)
            .populate('studentId', 'name rollNumber email')
            .sort({ createdAt: -1 });

        const total = marks.length;
        const totalMarks = marks.reduce((sum, m) => sum + m.marks, 0);
        const average = total ? Math.round(totalMarks / total) : 0;
        const passCount = marks.filter(m => m.marks >= 40).length;
        const failCount = marks.filter(m => m.marks < 40).length;

        res.json({
            success: true,
            data: marks,
            stats: {
                total,
                average,
                passCount,
                failCount,
                passPercentage: total ? Math.round((passCount / total) * 100) : 0
            }
        });
    } catch (error) {
        console.error('Get marks error:', error);
        res.status(500).json({ 
            message: 'Server error fetching marks',
            error: error.message 
        });
    }
};

// Update Marks
exports.updateMarks = async (req, res) => {
    try {
        const { marks } = req.body;
        
        const mark = await Marks.findByIdAndUpdate(
            req.params.id,
            { marks: parseInt(marks) },
            { new: true, runValidators: true }
        );

        if (!mark) {
            return res.status(404).json({ 
                success: false,
                message: 'Marks record not found' 
            });
        }

        res.json({
            success: true,
            message: 'Marks updated successfully',
            data: mark
        });
    } catch (error) {
        console.error('Update marks error:', error);
        res.status(500).json({ 
            message: 'Server error updating marks',
            error: error.message 
        });
    }
};

// Delete Marks
exports.deleteMarks = async (req, res) => {
    try {
        const mark = await Marks.findByIdAndDelete(req.params.id);
        if (!mark) {
            return res.status(404).json({ 
                success: false,
                message: 'Marks record not found' 
            });
        }
        res.json({ success: true, message: 'Marks deleted successfully' });
    } catch (error) {
        console.error('Delete marks error:', error);
        res.status(500).json({ 
            message: 'Server error deleting marks',
            error: error.message 
        });
    }
};