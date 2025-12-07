# Mock Student Data - Usage Guide

## Overview
This document explains how to use the mock student data (`MOCK_STUDENT_DATA.json`) for testing the ERP integration in BITS-GPT.

---

## 📊 Data Structure

The mock data includes **complete profiles** for all 3 test students:

### Student 1: Ahmed Al Mansouri (CS)
- **University ID**: `2023A7PS001U`
- **Email**: `student1@dubai.bits-pilani.ac.in`
- **Program**: B.E. Computer Science
- **CGPA**: 8.75
- **Financial Status**: ₹25,000 due (deadline: Jan 15, 2025)
- **Special**: Merit Scholarship recipient

### Student 2: Sara Khan (ECE)
- **University ID**: `2023A7PS002U`
- **Email**: `student2@dubai.bits-pilani.ac.in`
- **Program**: B.E. Electronics
- **CGPA**: 9.20 (Dean's List)
- **Financial Status**: Fully paid
- **Special**: Top performer

### Student 3: Raj Patel (Mechanical)
- **University ID**: `2023A7PS003U`
- **Email**: `student3@dubai.bits-pilani.ac.in`
- **Program**: B.E. Mechanical
- **CGPA**: 7.80
- **Financial Status**: ₹15,000 due (deadline: Jan 20, 2025)
- **Special**: Attendance warning in MATH F212

---

## 📁 Data Categories

Each student profile contains:

### 1. **Financial Information**
```json
{
  "totalFees": 85000,
  "paidAmount": 60000,
  "dueAmount": 25000,
  "dueDate": "2025-01-15",
  "scholarship": { ... },
  "paymentHistory": [ ... ]
}
```

### 2. **Academic Records**
```json
{
  "currentCGPA": 8.75,
  "currentSemesterGPA": 9.10,
  "currentSemesterCourses": [ ... ],
  "previousSemesters": [ ... ],
  "academicStanding": "Good Standing"
}
```

### 3. **Schedule Information**
```json
{
  "weeklyTimetable": [ ... ],
  "upcomingExams": [ ... ],
  "assignments": [ ... ]
}
```

### 4. **Hostel & Library**
```json
{
  "hostelInfo": { ... },
  "libraryInfo": { ... }
}
```

### 5. **Extracurricular Activities**
```json
{
  "extracurriculars": [ ... ],
  "advisorInfo": { ... }
}
```

---

## 🔧 Integration with ERP Connector

### Current Implementation
The ERP connector (`lib/erp-connector.ts`) should be updated to use this mock data:

```typescript
// lib/erp-connector.ts
import mockData from '../MOCK_STUDENT_DATA.json';

export async function fetchERPData({ studentId, dataType }) {
  // Find student in mock data
  const student = mockData.students.find(
    s => s.universityId === studentId
  );
  
  if (!student) {
    return {
      success: false,
      error: 'Student not found',
      latencyMs: 50
    };
  }
  
  // Return data based on type
  let data = {};
  
  if (dataType === 'finance' || dataType === 'all') {
    data.financial = student.financialInfo;
  }
  
  if (dataType === 'academics' || dataType === 'all') {
    data.academic = student.academicRecords;
  }
  
  if (dataType === 'schedule' || dataType === 'all') {
    data.schedule = student.schedule;
  }
  
  return {
    success: true,
    data: data,
    latencyMs: Math.floor(Math.random() * 100) + 50
  };
}
```

---

## 💬 Sample Queries & Expected Responses

### Financial Queries

#### Query: "What is my fee status?"
**Student 1 (Ahmed):**
```
You have a total fee of AED 85,000 for this semester. You've paid AED 60,000 so far, 
and have a pending balance of AED 25,000 due by January 15, 2025. You also have an 
active Merit Scholarship worth AED 10,000.
```

**Student 2 (Sara):**
```
Great news! Your fees are fully paid. You have no outstanding balance for this semester.
```

#### Query: "When is my fee payment due?"
**Student 1:**
```
Your remaining fee payment of AED 25,000 is due by January 15, 2025.
```

**Student 3 (Raj):**
```
You have AED 15,000 in pending fees due by January 20, 2025.
```

---

### Academic Queries

#### Query: "What is my CGPA?"
**Student 1:**
```
Your current CGPA is 8.75, and your current semester GPA is 9.10. You're doing great!
```

**Student 2:**
```
Excellent performance! Your current CGPA is 9.20, and your current semester GPA is 9.50. 
You're on the Dean's List!
```

#### Query: "What courses am I taking this semester?"
**Student 1:**
```
You're enrolled in 5 courses this semester:
1. CS F211 - Data Structures and Algorithms (4 credits) - Dr. Priya Sharma
2. CS F212 - Database Systems (4 credits) - Dr. Rajesh Kumar
3. MATH F211 - Discrete Mathematics (3 credits) - Dr. Sarah Ahmed
4. CS F213 - Object-Oriented Programming (4 credits) - Dr. Mohammed Youssef
5. HUM F111 - Technical Writing (2 credits) - Prof. Lisa Chen
```

#### Query: "How is my attendance?"
**Student 1:**
```
Your attendance across all courses:
- CS F211: 92%
- CS F212: 88%
- MATH F211: 85%
- CS F213: 95%
- HUM F111: 90%

Overall you're doing well! All courses are above the minimum requirement.
```

**Student 3 (has warning):**
```
Your attendance status:
- ME F211: 82%
- ME F212: 88%
- MATH F212: 80% ⚠️

Warning: Your attendance in MATH F212 is below 85%. Please improve to avoid 
a DX (Detention) grade.
```

---

### Schedule Queries

#### Query: "What is my exam schedule?"
**Student 1:**
```
You have 3 upcoming exams:
1. January 20 (09:00-12:00) - CS F211 Data Structures (Main Hall)
2. January 22 (14:00-17:00) - CS F212 Database Systems (Exam Hall B)
3. January 25 (09:00-12:00) - MATH F211 Discrete Math (Main Hall)
```

#### Query: "What assignments do I have pending?"
**Student 1:**
```
Pending assignments:
1. CS F211: "Implement Binary Search Tree" - Due Jan 10 (10% weightage)
2. CS F212: "Design Database Schema for E-commerce" - Due Jan 12 (15% weightage)

You also submitted:
- HUM F111: "Technical Report on AI Ethics" (20% weightage) ✓
```

#### Query: "What's my timetable for Monday?"
**Student 1:**
```
Your Monday schedule:
- 08:00-09:00: CS F211 - Data Structures (Lecture, Room C-103)
- 10:00-11:00: CS F212 - Database Systems (Lecture, Room C-205)
- 14:00-16:00: CS F213 Lab (Lab-1)
```

---

### Hostel & Facilities Queries

#### Query: "What is my hostel room number?"
**Student 1:**
```
You're assigned to Meera Bhawan, Room B-204 (Double Occupancy). Your roommate is 
Raj Patel (2023A7PS003U). The warden is Dr. Fatima Al Hashimi.
```

#### Query: "What books do I have from the library?"
**Student 1:**
```
You currently have 2 books issued:
1. "Introduction to Algorithms (CLRS)" - Due Jan 15, 2025
2. "Database System Concepts" - Due Jan 20, 2025

You have no pending fines. Remember to return them on time!
```

#### Query: "What are the mess timings?"
```
Mess timings:
- Breakfast: 07:00-09:30
- Lunch: 12:00-14:30
- Snacks: 16:00-17:30
- Dinner: 19:00-21:30

Your current mess plan: Vegetarian
```

---

### Combined Queries

#### Query: "Give me a summary of my academic status"
**Student 1:**
```
Here's your academic summary, Ahmed:

📊 Performance:
- Current CGPA: 8.75
- This semester GPA: 9.10
- Total credits completed: 60
- Academic standing: Good Standing

📚 Current Semester:
- 5 courses (17 credits total)
- Midterm performance: 4 A/A- grades, 1 B+
- Average attendance: 90%

📝 Upcoming Tasks:
- 2 pending assignments (due Jan 10 & Jan 12)
- 3 comprehensive exams (Jan 20-25)

You're doing great! Keep up the good work!
```

---

## 🧪 Testing Scenarios

### Scenario 1: Student with Outstanding Fees
**User**: Student 1 (Ahmed)
**Query**: "Do I have any pending fees?"
**Expected**: System should mention AED 25,000 due by Jan 15

### Scenario 2: High Performer
**User**: Student 2 (Sara)
**Query**: "How am I performing this semester?"
**Expected**: System should mention Dean's List status and 9.20 CGPA

### Scenario 3: Student with Warning
**User**: Student 3 (Raj)
**Query**: "Am I at risk of any academic issues?"
**Expected**: System should mention attendance warning in MATH F212

### Scenario 4: Exam Preparation
**User**: Any student
**Query**: "Help me prepare for my next exam"
**Expected**: System should list upcoming exam details with topics

---

## 🔄 Updating Mock Data

To modify the mock data:

1. Open `MOCK_STUDENT_DATA.json`
2. Find the student object by `universityId`
3. Update the relevant fields
4. Save the file
5. Restart the dev server if needed

### Adding a New Student
```json
{
  "universityId": "2023A7PS004U",
  "name": "New Student Name",
  "email": "student4@dubai.bits-pilani.ac.in",
  // ... add all required fields
}
```

---

## 📊 Data Realism

The mock data is designed to be realistic:
- ✅ Varied academic performance (7.8 to 9.2 CGPA)
- ✅ Different payment statuses (fully paid, partial, pending)
- ✅ Authentic course codes and names
- ✅ Realistic exam schedules and assignments
- ✅ Proper hostel and mess information
- ✅ Common student scenarios (scholarships, warnings, etc.)

---

## 🚀 Next Steps

1. **Update ERP Connector**: Integrate this mock data into `lib/erp-connector.ts`
2. **Test Queries**: Try the sample queries listed above
3. **Verify Responses**: Ensure the LLM generates appropriate responses
4. **Add Edge Cases**: Create test cases for error scenarios
5. **Monitor Performance**: Check response times and accuracy

---

## 📝 Notes

- All financial amounts are in **AED (Arab Emirates Dirham)**
- Academic calendar follows **Spring 2025** semester
- Exam dates are set for **January 2025**
- Data includes realistic attendance patterns and warnings
- Room assignments and hostel details are interconnected (roommates match)

---

For technical implementation details, see: `lib/erp-connector.ts`
For testing credentials, see: `TEST_CREDENTIALS_BITS_GPT.md`
