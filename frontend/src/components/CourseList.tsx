import React, { useEffect, useState } from 'react';
import { courseService, Course } from '@/lib/services/courses';
import { useAuth } from '@/contexts/AuthContext';

export const CourseList: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const data = await courseService.getAll();
        setCourses(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch courses');
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const handleEnroll = async (courseId: number) => {
    try {
      await courseService.enroll(courseId);
      // Refresh the course list or update the specific course's enrollment status
      const updatedCourses = courses.map(course =>
        course.id === courseId
          ? { ...course, isEnrolled: true }
          : course
      );
      setCourses(updatedCourses);
    } catch (err: any) {
      setError(err.message || 'Failed to enroll in course');
    }
  };

  if (loading) {
    return <div>Loading courses...</div>;
  }

  if (error) {
    return <div className="text-red-500">Error: {error}</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
      {courses.map((course) => (
        <div
          key={course.id}
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
        >
          <h3 className="text-xl font-semibold mb-2">{course.title}</h3>
          <p className="text-gray-600 mb-4">{course.description}</p>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">
              Code: {course.code}
            </span>
            <span className="text-sm text-gray-500">
              Credits: {course.credits}
            </span>
          </div>
          {user?.role === 'student' && !course.isEnrolled && (
            <button
              onClick={() => handleEnroll(course.id)}
              className="mt-4 w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition-colors"
            >
              Enroll
            </button>
          )}
          {course.isEnrolled && (
            <span className="mt-4 block text-center text-green-500">
              Enrolled
            </span>
          )}
        </div>
      ))}
    </div>
  );
}; 