import React, { useEffect, useState } from 'react';
import { examService, Exam } from '@/lib/services/exams';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorBoundary } from './ErrorBoundary';

interface ExamListProps {
  courseId: number;
}

export const ExamList: React.FC<ExamListProps> = ({ courseId }) => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchExams = async () => {
      try {
        setLoading(true);
        const data = await examService.getAll(courseId);
        setExams(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch exams');
      } finally {
        setLoading(false);
      }
    };

    fetchExams();
  }, [courseId]);

  const handleStartExam = async (examId: number) => {
    try {
      await examService.startExam(courseId, examId);
      // Navigate to exam taking page
      window.location.href = `/courses/${courseId}/exams/${examId}/take`;
    } catch (err: any) {
      setError(err.message || 'Failed to start exam');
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
      {exams.map((exam) => (
        <div
          key={exam.id}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-semibold">{exam.title}</h3>
              <p className="text-gray-600 mt-2">{exam.description}</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">
                Duration: {exam.duration} minutes
              </div>
              <div className="text-sm text-gray-500">
                Points: {exam.totalPoints}
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-between items-center">
            <div className="text-sm text-gray-500">
              Start Time: {new Date(exam.startTime).toLocaleString()}
            </div>

            {user?.role === 'student' && exam.isPublished && (
              <button
                onClick={() => handleStartExam(exam.id)}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
              >
                Start Exam
              </button>
            )}

            {user?.role === 'instructor' && (
              <div className="space-x-2">
                <button
                  onClick={() => {/* Navigate to edit exam */}}
                  className="text-blue-500 hover:text-blue-700"
                >
                  Edit
                </button>
                <button
                  onClick={() => {/* Navigate to view results */}}
                  className="text-green-500 hover:text-green-700"
                >
                  View Results
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}; 