// ERP Mock Connector for BITS-GPT
// Simulates university ERP API responses for testing

export interface StudentFinanceData {
    outstanding_amount: number;
    currency: string;
    due_date: string;
    payment_link: string;
    transaction_history: Array<{
        date: string;
        amount: number;
        description: string;
        status: 'paid' | 'pending' | 'overdue';
    }>;
}

export interface StudentAcademicData {
    cgpa: number;
    current_semester: number;
    enrolled_courses: Array<{
        code: string;
        name: string;
        credits: number;
        instructor: string;
    }>;
    attendance: {
        overall_percentage: number;
        by_course: Record<string, number>;
    };
    grade_summary: Array<{
        semester: number;
        sgpa: number;
        courses: Array<{
            code: string;
            grade: string;
            credits: number;
        }>;
    }>;
}

export interface StudentScheduleData {
    timetable: Array<{
        day: string;
        time: string;
        course_code: string;
        course_name: string;
        room: string;
        type: 'lecture' | 'tutorial' | 'lab';
    }>;
    upcoming_exams: Array<{
        date: string;
        course_code: string;
        course_name: string;
        type: 'mid-term' | 'final' | 'quiz';
        venue: string;
    }>;
}

export interface FacultyData {
    teaching_schedule: Array<{
        day: string;
        time: string;
        course_code: string;
        section: string;
        room: string;
    }>;
    course_rosters: Array<{
        course_code: string;
        total_students: number;
        sections: string[];
    }>;
    research_grants: Array<{
        title: string;
        amount: number;
        funding_agency: string;
        status: 'active' | 'completed' | 'applied';
    }>;
}

/**
 * Mock student database
 */
const mockStudentData: Record<string, {
    student_id: string;
    name: string;
    email: string;
    program: string;
    finance: StudentFinanceData;
    academics: StudentAcademicData;
    schedule: StudentScheduleData;
}> = {
    '2023A7PS001U': {
        student_id: '2023A7PS001U',
        name: 'Ahmed Al Mansouri',
        email: 'ahmed.mansouri@dubai.bits-pilani.ac.in',
        program: 'B.E. Computer Science',
        finance: {
            outstanding_amount: 2450.00,
            currency: 'AED',
            due_date: '2025-01-15',
            payment_link: 'https://bits-pay.ae/pay/2023A7PS001U',
            transaction_history: [
                {
                    date: '2024-08-01',
                    amount: 35000,
                    description: 'Semester Fee - Fall 2024',
                    status: 'paid',
                },
                {
                    date: '2024-09-15',
                    amount: 1200,
                    description: 'Late Fee',
                    status: 'pending',
                },
                {
                    date: '2024-10-01',
                    amount: 1250,
                    description: 'Hostel Charges - October',
                    status: 'pending',
                },
            ],
        },
        academics: {
            cgpa: 8.4,
            current_semester: 5,
            enrolled_courses: [
                {
                    code: 'CS F211',
                    name: 'Data Structures & Algorithms',
                    credits: 4,
                    instructor: 'Dr. Priya Sharma',
                },
                {
                    code: 'MATH F111',
                    name: 'Mathematics III',
                    credits: 3,
                    instructor: 'Prof. Rajesh Kumar',
                },
                {
                    code: 'CS F342',
                    name: 'Computer Architecture',
                    credits: 3,
                    instructor: 'Dr. Mohammed Hassan',
                },
                {
                    code: 'BITS F343',
                    name: 'Fuzzy Logic & Applications',
                    credits: 3,
                    instructor: 'Dr. Fatima Al Zaabi',
                },
            ],
            attendance: {
                overall_percentage: 87.5,
                by_course: {
                    'CS F211': 92.0,
                    'MATH F111': 85.0,
                    'CS F342': 88.0,
                    'BITS F343': 85.0,
                },
            },
            grade_summary: [
                {
                    semester: 1,
                    sgpa: 8.2,
                    courses: [
                        { code: 'CS F111', grade: 'A', credits: 4 },
                        { code: 'MATH F110', grade: 'A-', credits: 3 },
                        { code: 'EEE F111', grade: 'B+', credits: 3 },
                    ],
                },
                {
                    semester: 2,
                    sgpa: 8.5,
                    courses: [
                        { code: 'CS F211', grade: 'A', credits: 4 },
                        { code: 'BITS F110', grade: 'A', credits: 3 },
                        { code: 'ME F110', grade: 'B+', credits: 3 },
                    ],
                },
            ],
        },
        schedule: {
            timetable: [
                {
                    day: 'Monday',
                    time: '8:00 AM - 9:30 AM',
                    course_code: 'CS F211',
                    course_name: 'Data Structures & Algorithms',
                    room: 'F103',
                    type: 'lecture',
                },
                {
                    day: 'Monday',
                    time: '10:00 AM - 11:00 AM',
                    course_code: 'MATH F111',
                    course_name: 'Mathematics III',
                    room: 'F201',
                    type: 'lecture',
                },
                {
                    day: 'Tuesday',
                    time: '2:00 PM - 5:00 PM',
                    course_code: 'CS F211',
                    course_name: 'DSA Lab',
                    room: 'Lab G308',
                    type: 'lab',
                },
                {
                    day: 'Wednesday',
                    time: '8:00 AM - 9:30 AM',
                    course_code: 'CS F342',
                    course_name: 'Computer Architecture',
                    room: 'F104',
                    type: 'lecture',
                },
            ],
            upcoming_exams: [
                {
                    date: '2025-01-10',
                    course_code: 'CS F211',
                    course_name: 'Data Structures & Algorithms',
                    type: 'mid-term',
                    venue: 'Main Auditorium',
                },
                {
                    date: '2025-01-15',
                    course_code: 'MATH F111',
                    course_name: 'Mathematics III',
                    type: 'mid-term',
                    venue: 'F Building, Rooms 101-105',
                },
            ],
        },
    },
};

/**
 * Fetch student financial data from mock ERP
 */
export async function fetchStudentFinance(studentId: string): Promise<StudentFinanceData> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const student = mockStudentData[studentId];
    if (!student) {
        throw new Error('Student not found in ERP system');
    }

    return student.finance;
}

/**
 * Fetch student academic data from mock ERP
 */
export async function fetchStudentAcademics(studentId: string): Promise<StudentAcademicData> {
    await new Promise(resolve => setTimeout(resolve, 500));

    const student = mockStudentData[studentId];
    if (!student) {
        throw new Error('Student not found in ERP system');
    }

    return student.academics;
}

/**
 * Fetch student schedule from mock ERP
 */
export async function fetchStudentSchedule(studentId: string): Promise<StudentScheduleData> {
    await new Promise(resolve => setTimeout(resolve, 500));

    const student = mockStudentData[studentId];
    if (!student) {
        throw new Error('Student not found in ERP system');
    }

    return student.schedule;
}

/**
 * Fetch complete student profile
 */
export async function fetchStudentProfile(studentId: string) {
    await new Promise(resolve => setTimeout(resolve, 500));

    const student = mockStudentData[studentId];
    if (!student) {
        throw new Error('Student not found in ERP system');
    }

    return student;
}

/**
 * Test ERP connection
 */
export async function testERPConnection(): Promise<boolean> {
    try {
        await new Promise(resolve => setTimeout(resolve, 100));
        return true;
    } catch {
        return false;
    }
}

/**
 * Unified ERP data fetcher based on query type
 */
export async function fetchERPData(params: {
    studentId: string;
    dataType: 'finance' | 'academics' | 'schedule' | 'all';
}): Promise<any> {
    const { studentId, dataType } = params;

    const startTime = Date.now();

    try {
        let data;

        switch (dataType) {
            case 'finance':
                data = await fetchStudentFinance(studentId);
                break;
            case 'academics':
                data = await fetchStudentAcademics(studentId);
                break;
            case 'schedule':
                data = await fetchStudentSchedule(studentId);
                break;
            case 'all':
                data = await fetchStudentProfile(studentId);
                break;
            default:
                throw new Error('Invalid data type');
        }

        return {
            success: true,
            data,
            latencyMs: Date.now() - startTime,
        };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
            latencyMs: Date.now() - startTime,
        };
    }
}
