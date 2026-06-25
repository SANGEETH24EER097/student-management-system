const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

// Mark Attendance
exports.markAttendance = async (req, res) => {
    try {
        const { studentId, status, date } = req.body;

        const student = await Student.findById(studentId);
        if (!student) {
            return res.status(404).json({ 
                success: false,
                message: 'Student not found' 
            });
        }

        const today = date ? new Date(date) : new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const existing = await Attendance.findOne({
            studentId,
            date: { $gte: today, $lt: tomorrow }
        });

        if (existing) {
            existing.status = status;
            await existing.save();
            return res.json({
                success: true,
                message: 'Attendance updated successfully',
                data: existing
            });
        }

        const attendance = new Attendance({
            studentId,
            status,
            date: date || new Date(),
            department: student.department,
            year: student.year,
            semester: student.semester
        });

        await attendance.save();

        res.status(201).json({
            success: true,
            message: 'Attendance marked successfully',
            data: attendance
        });
    } catch (error) {
        console.error('Mark attendance error:', error);
        res.status(500).json({ 
            message: 'Server error marking attendance',
            error: error.message 
        });
    }
};

// Get Attendance
exports.getAttendance = async (req, res) => {
    try {
        const { department, year, date, studentId } = req.query;
        
        let filter = {};
        if (department) filter.department = department;
        if (year) filter.year = year;
        if (studentId) filter.studentId = studentId;
        if (date) {
            const startDate = new Date(date);
            startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(date);
            endDate.setHours(23, 59, 59, 999);
            filter.date = { $gte: startDate, $lte: endDate };
        }

        const attendance = await Attendance.find(filter)
            .populate('studentId', 'name rollNumber email')
            .sort({ date: -1 });

        const stats = {
            total: attendance.length,
            present: attendance.filter(a => a.status === 'Present').length,
            absent: attendance.filter(a => a.status === 'Absent').length,
            percentage: attendance.length ? 
                Math.round((attendance.filter(a => a.status === 'Present').length / attendance.length) * 100) : 0
        };

        res.json({ success: true, data: attendance, stats });
    } catch (error) {
        console.error('Get attendance error:', error);
        res.status(500).json({ 
            message: 'Server error fetching attendance',
            error: error.message 
        });
    }
};

// Get Attendance by Student
exports.getStudentAttendance = async (req, res) => {
    try {
        const { studentId } = req.params;
        const { startDate, endDate } = req.query;

        let filter = { studentId };
        if (startDate && endDate) {
            filter.date = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        const attendance = await Attendance.find(filter).sort({ date: -1 });

        const stats = {
            total: attendance.length,
            present: attendance.filter(a => a.status === 'Present').length,
            absent: attendance.filter(a => a.status === 'Absent').length,
            percentage: attendance.length ? 
                Math.round((attendance.filter(a => a.status === 'Present').length / attendance.length) * 100) : 0
        };

        res.json({ success: true, data: attendance, stats });
    } catch (error) {
        console.error('Get student attendance error:', error);
        res.status(500).json({ 
            message: 'Server error fetching student attendance',
            error: error.message 
        });
    }
};