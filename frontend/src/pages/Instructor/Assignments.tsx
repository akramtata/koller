
import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { Book, FileText, CheckSquare, Upload, Edit, Trash2, Plus, Search, Filter, Calendar, Clock, Users, FileUp, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';

const InstructorAssignments = () => {
  const navLinks = [
    { to: '/instructor/dashboard', icon: <Book size={20} />, label: 'Dashboard' },
    { to: '/instructor/courses', icon: <Book size={20} />, label: 'Courses' },
    { to: '/instructor/assignments', icon: <FileText size={20} />, label: 'Assignments' },
    { to: '/instructor/exams', icon: <CheckSquare size={20} />, label: 'Exams' },
  ];

  const { toast } = useToast();
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [showSubmissions, setShowSubmissions] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    courseId: '',
    dueDate: '',
    maxPoints: 100,
    instructions: '',
    attachments: [],
    isActive: true
  });

  useEffect(() => {
    fetchCourses();
    fetchAssignments();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await api.get('/courses', { params: { instructorId: user?.id } });
      setCourses(response.data.data.courses);
    } catch (error) {
      console.error('Failed to load courses:', error);
      toast({
        title: 'Error',
        description: 'Failed to load courses',
        variant: 'destructive',
      });
    }
  };

  const fetchAssignments = async () => {
    try {
      const response = await api.get('/assignments', { params: { instructorId: user?.id } });
      setAssignments(response.data.data.assignments);
    } catch (error) {
      console.error('Failed to load assignments:', error);
      toast({
        title: 'Error',
        description: 'Failed to load assignments',
        variant: 'destructive',
      });
    }
  };

  const fetchSubmissions = async (assignmentId) => {
    try {
      const response = await api.get(`/assignments/${assignmentId}/submissions`);
      setSubmissions(response.data.data.submissions);
    } catch (error) {
      console.error('Failed to load submissions:', error);
      toast({
        title: 'Error',
        description: 'Failed to load submissions',
        variant: 'destructive',
      });
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : (name === 'maxPoints') ? Number(value) : value 
    }));
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      courseId: '',
      dueDate: '',
      maxPoints: 100,
      instructions: '',
      attachments: [],
      isActive: true
    });
    setEditingAssignment(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      if (editingAssignment) {
        await api.put(`/assignments/${editingAssignment._id}`, formData);
        toast({
          title: 'Success',
          description: 'Assignment updated successfully',
        });
      } else {
        await api.post('/assignments', { ...formData, instructorId: user?.id });
        toast({
          title: 'Success',
          description: 'Assignment created successfully',
        });
      }
      resetForm();
      fetchAssignments();
    } catch (error) {
      console.error('Failed to save assignment:', error.response ? error.response.data : error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to save assignment',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (assignment) => {
    setEditingAssignment(assignment);
    setFormData({
      title: assignment.title,
      description: assignment.description,
      courseId: assignment.courseId?._id || assignment.courseId,
      dueDate: assignment.dueDate ? new Date(assignment.dueDate).toISOString().split('T')[0] : '',
      maxPoints: assignment.maxPoints || 100,
      instructions: assignment.instructions || '',
      attachments: assignment.attachments || [],
      isActive: assignment.isActive !== undefined ? assignment.isActive : true
    });
    setShowForm(true);
  };

  const handleDelete = async (assignmentId) => {
    if (!window.confirm('Are you sure you want to delete this assignment? This action cannot be undone.')) {
      return;
    }

    try {
      await api.delete(`/assignments/${assignmentId}`);
      toast({
        title: 'Success',
        description: 'Assignment deleted successfully',
      });
      fetchAssignments();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete assignment',
        variant: 'destructive',
      });
    }
  };

  const handleViewSubmissions = (assignment) => {
    setSelectedAssignment(assignment);
    fetchSubmissions(assignment._id);
    setShowSubmissions(true);
  };

  const handleGradeSubmission = async (submissionId, grade, feedback) => {
    try {
      await api.put(`/assignments/submissions/${submissionId}/grade`, {
        grade,
        feedback
      });
      toast({
        title: 'Success',
        description: 'Submission graded successfully',
      });
      fetchSubmissions(selectedAssignment._id);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to grade submission',
        variant: 'destructive',
      });
    }
  };

  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         assignment.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = !filterCourse || assignment.courseId?._id === filterCourse;
    const matchesStatus = !filterStatus || 
      (filterStatus === 'active' && assignment.isActive) ||
      (filterStatus === 'inactive' && !assignment.isActive);
    return matchesSearch && matchesCourse && matchesStatus;
  });

  const getStatusColor = (assignment) => {
    if (!assignment.isActive) return 'bg-gray-100 text-gray-800';
    const now = new Date();
    const dueDate = new Date(assignment.dueDate);
    if (dueDate < now) return 'bg-red-100 text-red-800';
    if (dueDate - now < 24 * 60 * 60 * 1000) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  const getStatusText = (assignment) => {
    if (!assignment.isActive) return 'Inactive';
    const now = new Date();
    const dueDate = new Date(assignment.dueDate);
    if (dueDate < now) return 'Overdue';
    if (dueDate - now < 24 * 60 * 60 * 1000) return 'Due Soon';
    return 'Active';
  };

  return (
    <DashboardLayout navLinks={navLinks}>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Assignment Management</h1>
          <Button 
            onClick={() => setShowForm(!showForm)} 
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus size={20} className="mr-2" />
            {showForm ? 'Cancel' : 'Create Assignment'}
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="bg-white p-4 rounded-lg shadow-sm border mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search size={20} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search assignments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <select
              value={filterCourse}
              onChange={(e) => setFilterCourse(e.target.value)}
              className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">All Courses</option>
              {courses.map((course) => (
                <option key={course._id} value={course._id}>{course.title}</option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <Button 
              variant="outline" 
              onClick={() => { setSearchTerm(''); setFilterCourse(''); setFilterStatus(''); }}
            >
              <Filter size={16} className="mr-2" />
              Clear Filters
            </Button>
          </div>
        </div>

        {/* Assignment Form */}
        {showForm && (
          <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
            <h2 className="text-xl font-semibold mb-4">
              {editingAssignment ? 'Edit Assignment' : 'Create New Assignment'}
            </h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Course *</label>
                <select
                  name="courseId"
                  value={formData.courseId}
                  onChange={handleChange}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Course</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course._id}>{course.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date *</label>
                <input
                  type="datetime-local"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Points</label>
                <input
                  type="number"
                  name="maxPoints"
                  value={formData.maxPoints}
                  onChange={handleChange}
                  min={1}
                  max={1000}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  rows="3"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
                <textarea
                  name="instructions"
                  value={formData.instructions}
                  onChange={handleChange}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  rows="4"
                  placeholder="Detailed instructions for students..."
                />
              </div>
              <div className="md:col-span-2 flex items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-2"
                />
                <label className="text-sm font-medium text-gray-700">Active Assignment</label>
              </div>
              <div className="md:col-span-2 flex gap-3">
                <Button type="submit" disabled={isLoading} className="bg-blue-600 hover:bg-blue-700">
                  {isLoading ? 'Saving...' : (editingAssignment ? 'Update Assignment' : 'Create Assignment')}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Assignments List */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-900">Your Assignments ({filteredAssignments.length})</h2>
          </div>
          {filteredAssignments.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {filteredAssignments.map((assignment) => (
                <div key={assignment._id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{assignment.title}</h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(assignment)}`}>
                          {getStatusText(assignment)}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-3">{assignment.description}</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                          <Book size={16} />
                          <span>{assignment.courseId?.title || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar size={16} />
                          <span>{new Date(assignment.dueDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckSquare size={16} />
                          <span>{assignment.maxPoints} points</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users size={16} />
                          <span>{assignment.submissionCount || 0} submissions</span>
                        </div>
                      </div>
                      {assignment.instructions && (
                        <div className="mt-3">
                          <span className="text-sm font-medium text-gray-700">Instructions: </span>
                          <span className="text-sm text-gray-600">{assignment.instructions}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewSubmissions(assignment)}
                        className="text-green-600 border-green-600 hover:bg-green-50"
                      >
                        <FileUp size={16} className="mr-1" />
                        Submissions
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(assignment)}
                        className="text-blue-600 border-blue-600 hover:bg-blue-50"
                      >
                        <Edit size={16} className="mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(assignment._id)}
                        className="text-red-600 border-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={16} className="mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <FileText size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No assignments found</h3>
              <p className="text-gray-500 mb-4">
                {searchTerm || filterCourse || filterStatus 
                  ? 'Try adjusting your search or filters'
                  : 'Get started by creating your first assignment'
                }
              </p>
              {!searchTerm && !filterCourse && !filterStatus && (
                <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
                  <Plus size={20} className="mr-2" />
                  Create Assignment
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Submissions Modal */}
        {showSubmissions && selectedAssignment && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">
                  Submissions for: {selectedAssignment.title}
                </h2>
                <Button variant="outline" onClick={() => setShowSubmissions(false)}>
                  Close
                </Button>
              </div>
              
              {submissions.length > 0 ? (
                <div className="space-y-4">
                  {submissions.map((submission) => (
                    <div key={submission._id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-medium">
                            {submission.userId?.firstName} {submission.userId?.lastName}
                          </h4>
                          <p className="text-sm text-gray-500">
                            Submitted: {new Date(submission.submittedAt).toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          {submission.grade !== undefined ? (
                            <span className="text-lg font-bold text-green-600">
                              {submission.grade}/{selectedAssignment.maxPoints}
                            </span>
                          ) : (
                            <span className="text-sm text-gray-500">Not graded</span>
                          )}
                        </div>
                      </div>
                      
                      {submission.files && submission.files.length > 0 && (
                        <div className="mb-3">
                          <p className="text-sm font-medium text-gray-700 mb-2">Submitted Files:</p>
                          <div className="flex gap-2">
                            {submission.files.map((file, index) => (
                              <Button key={index} variant="outline" size="sm">
                                <Download size={16} className="mr-1" />
                                {file.name}
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {submission.comments && (
                        <div className="mb-3">
                          <p className="text-sm font-medium text-gray-700">Student Comments:</p>
                          <p className="text-sm text-gray-600">{submission.comments}</p>
                        </div>
                      )}
                      
                      {submission.grade === undefined && (
                        <div className="flex gap-2">
                          <input
                            type="number"
                            placeholder="Grade"
                            min="0"
                            max={selectedAssignment.maxPoints}
                            className="px-3 py-2 border rounded-md w-20"
                            id={`grade-${submission._id}`}
                          />
                          <input
                            type="text"
                            placeholder="Feedback"
                            className="px-3 py-2 border rounded-md flex-1"
                            id={`feedback-${submission._id}`}
                          />
                          <Button
                            size="sm"
                            onClick={() => {
                              const grade = document.getElementById(`grade-${submission._id}`).value;
                              const feedback = document.getElementById(`feedback-${submission._id}`).value;
                              if (grade) {
                                handleGradeSubmission(submission._id, Number(grade), feedback);
                              }
                            }}
                          >
                            Grade
                          </Button>
                        </div>
                      )}
                      
                      {submission.feedback && (
                        <div>
                          <p className="text-sm font-medium text-gray-700">Your Feedback:</p>
                          <p className="text-sm text-gray-600">{submission.feedback}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileUp size={48} className="mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No submissions yet</h3>
                  <p className="text-gray-500">Students haven't submitted any work for this assignment.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default InstructorAssignments;
