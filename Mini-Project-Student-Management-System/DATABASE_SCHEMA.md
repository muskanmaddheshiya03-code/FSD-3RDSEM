# CampusTrack Database Schema Reference

| Collection | Model File | Key Fields & Constraints |
|------------|------------|--------------------------|
| `sms_students` | `models/Student.js` | `name`, `rollNo` (unique), `email` (unique), `course`, `semester` (1–8), `age` (16–60), `cgpa` (0–10) |
| `sms_courses` | `models/Course.js` | `code` (unique), `name`, `department`, `credits` (1–10), `semester` (1–8), `faculty` |
| `sms_attendance` | `models/Attendance.js` | `studentId`, `date` (YYYY-MM-DD), `status` (`Present`/`Absent`/`Late`), unique index `(studentId, date)` |
| `sms_attendance_corrections` | `models/AttendanceCorrection.js` | `studentId`, `date`, `previousStatus`, `newStatus`, `reason`, `correctedBy` |
| `sms_marks` | `models/Mark.js` | `studentId`, `courseCode`, `subjectName`, `semester`, `credits`, `marksObtained`, `maxMarks`, `examType`, `grade`, `gradePoint` |
| `sms_exam_schedules` | `models/ExamSchedule.js` | `courseCode`, `subjectName`, `examDate`, `startTime`, `endTime`, `room`, `examType` |
| `sms_timetable` | `models/TimetableEntry.js` | `day`, `startTime`, `endTime`, `courseCode`, `subjectName`, `faculty`, `room`, indexed on `(day, room)` & `(day, faculty)` |
| `sms_library_books` | `models/LibraryBook.js` | `title`, `author`, `isbn` (unique sparse), `category`, `totalCopies`, `availableCopies` |
| `sms_library_loans` | `models/LibraryLoan.js` | `bookId`, `bookTitle`, `studentId`, `studentName`, `issuedAt`, `dueDate`, `returnedAt`, `fineAmount` |
| `sms_fees` | `models/FeeRecord.js` | `studentId`, `semester`, `tuitionFee`, `hostelFee`, `examFee`, `amountPaid`, `dueDate`, `status`, `receipts[]` |
| `sms_notifications` | `models/Notification.js` | `title`, `message`, `type` (`info`/`warning`/`success`), `read`, `createdAt` |
| `sms_users` | `models/User.js` | `name`, `email` (unique), `passwordHash` (scrypt), `role` (`admin`/`student`), `studentId` |
| `sms_activity_logs` | `models/ActivityLog.js` | `action`, `entity`, `message`, `timestamp` |
