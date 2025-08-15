import api from '../api';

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
}

export interface CreateCourseData {
  title: string;
  description: string;
  code: string;
  credits: number;
  departmentId: number;
  startDate: string;
  endDate: string;
}

export interface UpdateCourseData extends Partial<CreateCourseData> {
  isActive?: boolean;
}

export const courseService = {
  getAll: async (params?: { departmentId?: number; search?: string }) => {
    const response = await api.get('/courses', { params });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  },

  create: async (courseData: CreateCourseData) => {
    const response = await api.post('/courses', courseData);
    return response.data;
  },

  update: async (id: number, courseData: UpdateCourseData) => {
    const response = await api.patch(`/courses/${id}`, courseData);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/courses/${id}`);
    return response.data;
  },

  enroll: async (courseId: number) => {
    const response = await api.post(`/courses/${courseId}/enroll`);
    return response.data;
  },

  unenroll: async (courseId: number) => {
    const response = await api.delete(`/courses/${courseId}/enroll`);
    return response.data;
  },

  getEnrolledStudents: async (courseId: number) => {
    const response = await api.get(`/courses/${courseId}/students`);
    return response.data;
  },

  getAssignments: async (courseId: number) => {
    const response = await api.get(`/courses/${courseId}/assignments`);
    return response.data;
  },

  getExams: async (courseId: number) => {
    const response = await api.get(`/courses/${courseId}/exams`);
    return response.data;
  },

  getResources: async (courseId: number) => {
    const response = await api.get(`/courses/${courseId}/resources`);
    return response.data;
  }
}; 