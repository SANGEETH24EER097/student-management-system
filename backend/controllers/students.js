const Student = require('../models/Student');

// Create Student
exports.createStudent = async (req, res) => {
    try {
        const { name, rollNumber, email, department, year, semester, phone, gender } = req.body;

        // Check if student exists
        const existingStudent = await Student.findOne({ 
            $or: [{ rollNumber }, { email }] 
        });

        if (existingStudent) {
            if (existingStudent.rollNumber === rollNumber) {
                return res.status(400).json({ 
                    message: 'Student with this roll number already exists' 
                });
            }
            if (existingStudent.email === email) {
                return res.status(400).json({ 
                    message: 'Student with this email already exists' 
                });
            }
        }

        // Handle photo upload
        let photo = 'default.jpg';
        if (req.file) {
            photo = req.file.filename;
        }

        // Create student
        const student = new Student({
            name,
            rollNumber,
            email,
            department,
            year,
            semester: parseInt(semester),
            phone,
            gender,
            photo
        });

        await student.save();

        res.status(201).json({
            success: true,
            message: 'Student registered successfully',
            student
        });
    } catch (error) {
        console.error('Create student error:', error);
        res.status(500).json({ 
            message: 'Server error creating student',
            error: error.message 
        });
    }
};

// Get All Students with Filters
exports.getStudents = async (req, res) => {
    try {
        const { department, year, semester, search } = req.query;
        
        let filter = {};
        
        if (department) filter.department = department;
        if (year) filter.year = year;
        if (semester) filter.semester = parseInt(semester);
        
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { rollNumber: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const students = await Student.find(filter)
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: students.length,
            data: students
        });
    } catch (error) {
        console.error('Get students error:', error);
        res.status(500).json({ 
            message: 'Server error fetching students',
            error: error.message 
        });
    }
};

// Get Single Student
exports.getStudentById = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        
        if (!student) {
            return res.status(404).json({ 
                success: false,
                message: 'Student not found' 
            });
        }

        res.json({
            success: true,
            data: student
        });
    } catch (error) {
        console.error('Get student error:', error);
        res.status(500).json({ 
            message: 'Server error fetching student',
            error: error.message 
        });
    }
};

// Update Student
exports.updateStudent = async (req, res) => {
    try {
        let student = await Student.findById(req.params.id);
        
        if (!student) {
            return res.status(404).json({ 
                success: false,
                message: 'Student not found' 
            });
        }

        // Handle photo update
        let updateData = { ...req.body };
        if (req.file) {
            updateData.photo = req.file.filename;
        }

        // Convert semester to number
        if (updateData.semester) {
            updateData.semester = parseInt(updateData.semester);
        }

        student = await Student.findByIdAndUpdate(
            req.params.id,
            updateData,
            { 
                new: true,
                runValidators: true 
            }
        );

        res.json({
            success: true,
            message: 'Student updated successfully',
            data: student
        });
    } catch (error) {
        console.error('Update student error:', error);
        res.status(500).json({ 
            message: 'Server error updating student',
            error: error.message 
        });
    }
};

// Delete Student
exports.deleteStudent = async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        
        if (!student) {
            return res.status(404).json({ 
                success: false,
                message: 'Student not found' 
            });
        }

        res.json({
            success: true,
            message: 'Student deleted successfully'
        });
    } catch (error) {
        console.error('Delete student error:', error);
        res.status(500).json({ 
            message: 'Server error deleting student',
            error: error.message 
        });
    }
};

// Get Statistics
exports.getStats = async (req, res) => {
    try {
        const totalStudents = await Student.countDocuments();
        
        const departmentStats = await Student.aggregate([
            { $group: { 
                _id: '$department', 
                count: { $sum: 1 } 
            }},
            { $sort: { count: -1 } }
        ]);

        const yearStats = await Student.aggregate([
            { $group: { 
                _id: '$year', 
                count: { $sum: 1 } 
            }},
            { $sort: { _id: 1 } }
        ]);

        res.json({
            success: true,
            data: {
                totalStudents,
                departmentStats,
                yearStats
            }
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ 
            message: 'Server error fetching stats',
            error: error.message 
        });
    }
};