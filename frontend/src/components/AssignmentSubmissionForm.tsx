import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { assignmentService } from '@/lib/services/assignments';
import { LoadingSpinner } from './LoadingSpinner';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

const submissionSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => file.size <= MAX_FILE_SIZE, {
      message: 'File size must be less than 10MB',
    })
    .refine((file) => ALLOWED_FILE_TYPES.includes(file.type), {
      message: 'Only PDF, Word, and text files are allowed',
    }),
  comments: z.string().optional(),
});

type SubmissionFormData = z.infer<typeof submissionSchema>;

interface AssignmentSubmissionFormProps {
  courseId: number;
  assignmentId: number;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export const AssignmentSubmissionForm: React.FC<AssignmentSubmissionFormProps> = ({
  courseId,
  assignmentId,
  onSuccess,
  onError,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<SubmissionFormData>({
    resolver: zodResolver(submissionSchema),
  });

  const onSubmit = async (data: SubmissionFormData) => {
    try {
      setIsSubmitting(true);
      const formData = new FormData();
      formData.append('file', data.file);
      if (data.comments) {
        formData.append('comments', data.comments);
      }

      await assignmentService.submit(courseId, assignmentId, formData);
      reset();
      onSuccess?.();
    } catch (error: any) {
      onError?.(error.message || 'Failed to submit assignment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Upload File
        </label>
        <input
          type="file"
          {...register('file')}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-full file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
        />
        {errors.file && (
          <p className="mt-1 text-sm text-red-600">{errors.file.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Comments (Optional)
        </label>
        <textarea
          {...register('comments')}
          rows={3}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          placeholder="Add any comments about your submission..."
        />
        {errors.comments && (
          <p className="mt-1 text-sm text-red-600">{errors.comments.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
      >
        {isSubmitting ? <LoadingSpinner size="sm" color="white" /> : 'Submit'}
      </button>
    </form>
  );
}; 