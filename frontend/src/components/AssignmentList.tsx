import React, { useEffect, useState } from 'react';
import { assignmentService, Assignment } from '@/lib/services/assignments';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorBoundary } from './ErrorBoundary';

interface AssignmentListProps {
  courseId: number;
}

export const AssignmentList: React.FC<AssignmentListProps> = ({ courseId }) => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setLoading(true);
        const data = await assignmentService.getAll(courseId);
        setAssignments(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch assignments');
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, [courseId]);

  const handleSubmit = async (assignmentId: number, file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      await assignmentService.submit(courseId, assignmentId, formData);
      // Refresh assignments to update submission status
      const updatedAssignments = await assignmentService.getAll(courseId);
      setAssignments(updatedAssignments);
    } catch (err: any) {
      setError(err.message || 'Failed to submit assignment');
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <div className="text-red-500 p-4">{error}</div>;
  }

  return (
    <div className="space-y-4">
      {assignments.map((assignment) => (
        <div
          key={assignment.id}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-semibold">{assignment.title}</h3>
              <p className="text-gray-600 mt-2">{assignment.description}</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">
                Due: {new Date(assignment.dueDate).toLocaleDateString()}
              </div>
              <div className="text-sm text-gray-500">
                Points: {assignment.totalPoints}
              </div>
            </div>
          </div>

          {user?.role === 'student' && (
            <div className="mt-4">
              <input
                type="file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleSubmit(assignment.id, file);
                  }
                }}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-full file:border-0
                  file:text-sm file:font-semibold
                  file:bg-blue-50 file:text-blue-700
                  hover:file:bg-blue-100"
              />
            </div>
          )}

          {user?.role === 'instructor' && (
            <div className="mt-4">
              <button
                onClick={() => {/* Navigate to submissions view */}}
                className="text-blue-500 hover:text-blue-700"
              >
                View Submissions
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}; 