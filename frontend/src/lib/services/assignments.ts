import api from '../api';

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
}

export interface CreateAssignmentData {
  title: string;
  description: string;
  courseId: number;
  dueDate: string;
  totalPoints: number;
}

export interface UpdateAssignmentData extends Partial<CreateAssignmentData> {
  isPublished?: boolean;
}

export const assignmentService = {
  getAll: async (courseId: number) => {
    const response = await api.get(`/courses/${courseId}/assignments`);
    return response.data;
  },

  getById: async (courseId: number, assignmentId: number) => {
    const response = await api.get(`/courses/${courseId}/assignments/${assignmentId}`);
    return response.data;
  },

  create: async (courseId: number, assignmentData: CreateAssignmentData) => {
    const response = await api.post(`/courses/${courseId}/assignments`, assignmentData);
    return response.data;
  },

  update: async (courseId: number, assignmentId: number, assignmentData: UpdateAssignmentData) => {
    const response = await api.patch(`/courses/${courseId}/assignments/${assignmentId}`, assignmentData);
    return response.data;
  },

  delete: async (courseId: number, assignmentId: number) => {
    const response = await api.delete(`/courses/${courseId}/assignments/${assignmentId}`);
    return response.data;
  },

  submit: async (courseId: number, assignmentId: number, submissionData: FormData) => {
    const response = await api.post(`/courses/${courseId}/assignments/${assignmentId}/submit`, submissionData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getSubmissions: async (courseId: number, assignmentId: number) => {
    const response = await api.get(`/courses/${courseId}/assignments/${assignmentId}/submissions`);
    return response.data;
  },

  gradeSubmission: async (courseId: number, assignmentId: number, submissionId: number, grade: number, feedback: string) => {
    const response = await api.post(`/courses/${courseId}/assignments/${assignmentId}/submissions/${submissionId}/grade`, {
      grade,
      feedback,
    });
    return response.data;
  }
}; 