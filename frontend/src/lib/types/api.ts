// Common API response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// User types
export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: 'student' | 'instructor' | 'admin';
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

// Course types
export interface Course {
  id: number;
  title: string;
  description: string;
  code: string;
  credits: number;
  departmentId: number;
  instructorId: number;
  isActive: boolean;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  instructor?: User;
  department?: Department;
  isEnrolled?: boolean;
}

// Department types
export interface Department {
  id: number;
  name: string;
  code: string;
  description?: string;
  headId?: number;
  createdAt: string;
  updatedAt: string;
  head?: User;
}

// Assignment types
export interface Assignment {
  id: number;
  title: string;
  description: string;
  courseId: number;
  dueDate: string;
  totalPoints: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  course?: Course;
  submissions?: AssignmentSubmission[];
}

export interface AssignmentSubmission {
  id: number;
  assignmentId: number;
  studentId: number;
  fileUrl: string;
  submittedAt: string;
  grade?: number;
  feedback?: string;
  student?: User;
}

// Exam types
export interface Exam {
  id: number;
  title: string;
  description: string;
  courseId: number;
  startTime: string;
  duration: number;
  totalPoints: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  course?: Course;
  questions?: Question[];
  results?: ExamResult[];
}

export interface Question {
  id: number;
  examId: number;
  questionText: string;
  questionType: 'multiple_choice' | 'true_false' | 'short_answer' | 'essay';
  points: number;
  options?: string[];
  correctAnswer?: string;
}

export interface ExamResult {
  id: number;
  examId: number;
  studentId: number;
  score: number;
  startedAt: string;
  submittedAt: string;
  answers: ExamAnswer[];
  student?: User;
}

export interface ExamAnswer {
  id: number;
  resultId: number;
  questionId: number;
  answer: string;
  isCorrect?: boolean;
  points?: number;
}

// Notice types
export interface Notice {
  id: number;
  title: string;
  content: string;
  type: 'announcement' | 'event' | 'alert';
  priority: 'low' | 'medium' | 'high';
  targetAudience: string[];
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  attachments?: NoticeAttachment[];
  acknowledgements?: NoticeAcknowledgement[];
}

export interface NoticeAttachment {
  id: number;
  noticeId: number;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
}

export interface NoticeAcknowledgement {
  id: number;
  noticeId: number;
  userId: number;
  acknowledgedAt: string;
  user?: User;
}

// Error types
export interface ApiError {
  message: string;
  code?: string;
  status: number;
  errors?: {
    [key: string]: string[];
  };
} 