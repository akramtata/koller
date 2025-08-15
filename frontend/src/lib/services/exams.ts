import api from '../api';

export interface Exam {
  id: number;
  title: string;
  description: string;
  courseId: number;
  startTime: string;
  duration: number; // in minutes
  totalPoints: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExamData {
  title: string;
  description: string;
  courseId: number;
  startTime: string;
  duration: number;
  totalPoints: number;
}

export interface UpdateExamData extends Partial<CreateExamData> {
  isPublished?: boolean;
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

export const examService = {
  getAll: async (courseId: number) => {
    const response = await api.get(`/courses/${courseId}/exams`);
    return response.data;
  },

  getById: async (courseId: number, examId: number) => {
    const response = await api.get(`/courses/${courseId}/exams/${examId}`);
    return response.data;
  },

  create: async (courseId: number, examData: CreateExamData) => {
    const response = await api.post(`/courses/${courseId}/exams`, examData);
    return response.data;
  },

  update: async (courseId: number, examId: number, examData: UpdateExamData) => {
    const response = await api.patch(`/courses/${courseId}/exams/${examId}`, examData);
    return response.data;
  },

  delete: async (courseId: number, examId: number) => {
    const response = await api.delete(`/courses/${courseId}/exams/${examId}`);
    return response.data;
  },

  // Question management
  getQuestions: async (courseId: number, examId: number) => {
    const response = await api.get(`/courses/${courseId}/exams/${examId}/questions`);
    return response.data;
  },

  addQuestion: async (courseId: number, examId: number, questionData: Omit<Question, 'id' | 'examId'>) => {
    const response = await api.post(`/courses/${courseId}/exams/${examId}/questions`, questionData);
    return response.data;
  },

  updateQuestion: async (courseId: number, examId: number, questionId: number, questionData: Partial<Question>) => {
    const response = await api.patch(`/courses/${courseId}/exams/${examId}/questions/${questionId}`, questionData);
    return response.data;
  },

  deleteQuestion: async (courseId: number, examId: number, questionId: number) => {
    const response = await api.delete(`/courses/${courseId}/exams/${examId}/questions/${questionId}`);
    return response.data;
  },

  // Exam taking
  startExam: async (courseId: number, examId: number) => {
    const response = await api.post(`/courses/${courseId}/exams/${examId}/start`);
    return response.data;
  },

  submitAnswer: async (courseId: number, examId: number, questionId: number, answer: string) => {
    const response = await api.post(`/courses/${courseId}/exams/${examId}/questions/${questionId}/answer`, { answer });
    return response.data;
  },

  submitExam: async (courseId: number, examId: number) => {
    const response = await api.post(`/courses/${courseId}/exams/${examId}/submit`);
    return response.data;
  },

  // Results
  getResults: async (courseId: number, examId: number) => {
    const response = await api.get(`/courses/${courseId}/exams/${examId}/results`);
    return response.data;
  },

  getStudentResult: async (courseId: number, examId: number, studentId: number) => {
    const response = await api.get(`/courses/${courseId}/exams/${examId}/results/${studentId}`);
    return response.data;
  }
}; 