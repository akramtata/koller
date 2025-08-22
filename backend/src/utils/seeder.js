const User = require('../models/User');
const Department = require('../models/Department');
const Course = require('../models/Course');
const connectDB = require('../config/database');
require('dotenv').config({ path: '../config.env' });

// Sample data
const departments = [
  {
    name: 'Computer Science',
    code: 'CS',
    description: 'Department of Computer Science and Information Technology',
    shortDescription: 'Leading the future of technology and innovation',
    contactInfo: {
      email: 'cs@tatauniversity.edu',
      phone: '+1234567890',
      office: {
        building: 'Engineering Building',
        room: 'E-101',
        floor: '1st Floor'
      },
      website: 'https://cs.tatauniversity.edu'
    },
    location: {
      building: 'Engineering Building',
      floor: '1st Floor',
      wing: 'East Wing'
    },
    academicInfo: {
      established: new Date('2020-01-01'),
      degreePrograms: [
        {
          name: 'Bachelor of Science in Computer Science',
          level: 'bachelor',
          duration: 4,
          credits: 120,
          isActive: true
        },
        {
          name: 'Master of Science in Computer Science',
          level: 'master',
          duration: 2,
          credits: 60,
          isActive: true
        }
      ]
    },
    resources: {
      facilities: [
        {
          name: 'Computer Lab 1',
          description: 'High-performance computing lab with 30 workstations',
          capacity: 30,
          isAvailable: true
        },
        {
          name: 'Computer Lab 2',
          description: 'Software development lab with specialized tools',
          capacity: 25,
          isAvailable: true
        }
      ],
      equipment: [
        {
          name: 'High-Performance Workstations',
          description: 'Dell Precision workstations with RTX graphics',
          quantity: 55,
          condition: 'excellent'
        }
      ]
    },
    budget: {
      annual: 500000,
      current: 450000,
      currency: 'USD'
    },
    tags: ['technology', 'programming', 'software', 'AI', 'data-science']
  },
  {
    name: 'Mathematics',
    code: 'MATH',
    description: 'Department of Mathematics and Applied Sciences',
    shortDescription: 'Exploring the language of the universe',
    contactInfo: {
      email: 'math@tatauniversity.edu',
      phone: '+1234567891',
      office: {
        building: 'Science Building',
        room: 'S-201',
        floor: '2nd Floor'
      }
    },
    location: {
      building: 'Science Building',
      floor: '2nd Floor',
      wing: 'North Wing'
    },
    academicInfo: {
      established: new Date('2020-01-01'),
      degreePrograms: [
        {
          name: 'Bachelor of Science in Mathematics',
          level: 'bachelor',
          duration: 4,
          credits: 120,
          isActive: true
        }
      ]
    },
    budget: {
      annual: 300000,
      current: 280000,
      currency: 'USD'
    },
    tags: ['mathematics', 'statistics', 'calculus', 'algebra']
  },
  {
    name: 'Business Administration',
    code: 'BUS',
    description: 'Department of Business Administration and Management',
    shortDescription: 'Shaping future business leaders',
    contactInfo: {
      email: 'business@tatauniversity.edu',
      phone: '+1234567892',
      office: {
        building: 'Business Building',
        room: 'B-101',
        floor: '1st Floor'
      }
    },
    location: {
      building: 'Business Building',
      floor: '1st Floor',
      wing: 'West Wing'
    },
    academicInfo: {
      established: new Date('2020-01-01'),
      degreePrograms: [
        {
          name: 'Bachelor of Business Administration',
          level: 'bachelor',
          duration: 4,
          credits: 120,
          isActive: true
        },
        {
          name: 'Master of Business Administration',
          level: 'master',
          duration: 2,
          credits: 60,
          isActive: true
        }
      ]
    },
    budget: {
      annual: 400000,
      current: 380000,
      currency: 'USD'
    },
    tags: ['business', 'management', 'finance', 'marketing', 'entrepreneurship']
  }
];

const users = [
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@tatauniversity.edu',
    password: 'Admin@123',
    role: 'admin',
    isEmailVerified: true,
    isActive: true,
    preferences: {
      theme: 'auto',
      notifications: {
        email: true,
        push: true,
        sms: false
      },
      language: 'en'
    }
  },
  {
    firstName: 'John',
    lastName: 'Smith',
    email: 'john.smith@tatauniversity.edu',
    password: 'Instructor@123',
    role: 'instructor',
    studentId: 'INS001',
    isEmailVerified: true,
    isActive: true,
    preferences: {
      theme: 'light',
      notifications: {
        email: true,
        push: true,
        sms: false
      },
      language: 'en'
    }
  },
  {
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah.johnson@tatauniversity.edu',
    password: 'Instructor@123',
    role: 'instructor',
    studentId: 'INS002',
    isEmailVerified: true,
    isActive: true,
    preferences: {
      theme: 'dark',
      notifications: {
        email: true,
        push: false,
        sms: false
      },
      language: 'en'
    }
  },
  {
    firstName: 'Michael',
    lastName: 'Brown',
    email: 'michael.brown@tatauniversity.edu',
    password: 'Student@123',
    role: 'student',
    studentId: 'STU001',
    isEmailVerified: true,
    isActive: true,
    preferences: {
      theme: 'auto',
      notifications: {
        email: true,
        push: true,
        sms: false
      },
      language: 'en'
    }
  },
  {
    firstName: 'Emily',
    lastName: 'Davis',
    email: 'emily.davis@tatauniversity.edu',
    password: 'Student@123',
    role: 'student',
    studentId: 'STU002',
    isEmailVerified: true,
    isActive: true,
    preferences: {
      theme: 'light',
      notifications: {
        email: true,
        push: true,
        sms: false
      },
      language: 'en'
    }
  }
];

const courses = [
  {
    title: 'Introduction to Computer Science',
    code: 'CS101',
    description: 'A comprehensive introduction to computer science fundamentals, programming concepts, and problem-solving techniques.',
    shortDescription: 'Learn the basics of computer science and programming',
    category: 'computer-science',
    level: 'beginner',
    credits: 3,
    duration: 16,
    maxStudents: 50,
    price: 299,
    currency: 'USD',
    status: 'published',
    isPublic: true,
    isFeatured: true,
    tags: ['programming', 'basics', 'computer-science', 'python'],
    learningObjectives: [
      'Understand fundamental computer science concepts',
      'Learn basic programming in Python',
      'Develop problem-solving skills',
      'Gain hands-on experience with real projects'
    ],
    syllabus: [
      {
        week: 1,
        title: 'Introduction to Computer Science',
        description: 'Overview of computer science and its applications',
        topics: ['What is Computer Science', 'History of Computing', 'Career Paths']
      },
      {
        week: 2,
        title: 'Programming Fundamentals',
        description: 'Basic programming concepts and syntax',
        topics: ['Variables and Data Types', 'Control Structures', 'Functions']
      },
      {
        week: 3,
        title: 'Problem Solving',
        description: 'Algorithm design and problem-solving strategies',
        topics: ['Algorithm Design', 'Flowcharts', 'Pseudocode']
      }
    ],
    enrollment: {
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      isOpen: true
    },
    schedule: {
      startDate: new Date('2024-02-01'),
      endDate: new Date('2024-05-31'),
      sessions: [
        {
          day: 'monday',
          startTime: '10:00',
          endTime: '11:30',
          duration: 90
        },
        {
          day: 'wednesday',
          startTime: '10:00',
          endTime: '11:30',
          duration: 90
        }
      ]
    },
    grading: {
      assignments: 30,
      exams: 40,
      participation: 15,
      projects: 15
    },
    requirements: {
      minGrade: 60,
      attendance: 75
    }
  },
  {
    title: 'Advanced Web Development',
    code: 'CS301',
    description: 'Learn modern web development techniques including React, Node.js, and full-stack development.',
    shortDescription: 'Master modern web development technologies',
    category: 'computer-science',
    level: 'intermediate',
    credits: 4,
    duration: 16,
    maxStudents: 35,
    price: 399,
    currency: 'USD',
    status: 'published',
    isPublic: true,
    isFeatured: true,
    tags: ['web-development', 'react', 'nodejs', 'fullstack', 'javascript'],
    learningObjectives: [
      'Build responsive web applications',
      'Master React and modern JavaScript',
      'Develop backend APIs with Node.js',
      'Deploy full-stack applications'
    ],
    syllabus: [
      {
        week: 1,
        title: 'Modern JavaScript',
        description: 'ES6+ features and modern JavaScript patterns',
        topics: ['ES6 Features', 'Async/Await', 'Modules', 'Destructuring']
      },
      {
        week: 2,
        title: 'React Fundamentals',
        description: 'Introduction to React and component-based architecture',
        topics: ['Components', 'Props', 'State', 'Hooks']
      },
      {
        week: 3,
        title: 'State Management',
        description: 'Managing application state with Redux and Context API',
        topics: ['Redux', 'Context API', 'State Patterns']
      }
    ],
    enrollment: {
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      isOpen: true
    },
    schedule: {
      startDate: new Date('2024-02-01'),
      endDate: new Date('2024-05-31'),
      sessions: [
        {
          day: 'tuesday',
          startTime: '14:00',
          endTime: '16:00',
          duration: 120
        },
        {
          day: 'thursday',
          startTime: '14:00',
          endTime: '16:00',
          duration: 120
        }
      ]
    },
    grading: {
      assignments: 25,
      exams: 30,
      participation: 15,
      projects: 30
    },
    requirements: {
      minGrade: 70,
      attendance: 80
    }
  },
  {
    title: 'Business Fundamentals',
    code: 'BUS101',
    description: 'Introduction to business concepts, management principles, and entrepreneurial thinking.',
    shortDescription: 'Learn the fundamentals of business and management',
    category: 'business',
    level: 'beginner',
    credits: 3,
    duration: 16,
    maxStudents: 60,
    price: 249,
    currency: 'USD',
    status: 'published',
    isPublic: true,
    isFeatured: false,
    tags: ['business', 'management', 'entrepreneurship', 'economics'],
    learningObjectives: [
      'Understand basic business concepts',
      'Learn management principles',
      'Develop entrepreneurial mindset',
      'Analyze business case studies'
    ],
    syllabus: [
      {
        week: 1,
        title: 'Introduction to Business',
        description: 'Overview of business world and its components',
        topics: ['What is Business', 'Types of Businesses', 'Business Environment']
      },
      {
        week: 2,
        title: 'Management Principles',
        description: 'Basic management concepts and functions',
        topics: ['Planning', 'Organizing', 'Leading', 'Controlling']
      },
      {
        week: 3,
        title: 'Marketing Basics',
        description: 'Introduction to marketing concepts and strategies',
        topics: ['Marketing Mix', 'Target Market', 'Branding']
      }
    ],
    enrollment: {
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      isOpen: true
    },
    schedule: {
      startDate: new Date('2024-02-01'),
      endDate: new Date('2024-05-31'),
      sessions: [
        {
          day: 'monday',
          startTime: '13:00',
          endTime: '14:30',
          duration: 90
        },
        {
          day: 'wednesday',
          startTime: '13:00',
          endTime: '14:30',
          duration: 90
        }
      ]
    },
    grading: {
      assignments: 35,
      exams: 35,
      participation: 20,
      projects: 10
    },
    requirements: {
      minGrade: 60,
      attendance: 75
    }
  }
];

// Seeder function
async function seedData() {
  try {
    console.log('🌱 Starting database seeding...');

    // Connect to database
    await connectDB();
    console.log('✅ Connected to database');

    // Clear existing data
    await User.deleteMany({});
    await Department.deleteMany({});
    await Course.deleteMany({});
    console.log('🧹 Cleared existing data');

    // Create departments
    const createdDepartments = await Department.insertMany(departments);
    console.log(`✅ Created ${createdDepartments.length} departments`);

    // Update users with department references
    const csDept = createdDepartments.find(d => d.code === 'CS');
    const mathDept = createdDepartments.find(d => d.code === 'MATH');
    const busDept = createdDepartments.find(d => d.code === 'BUS');

    const updatedUsers = users.map(user => {
      if (user.role === 'instructor') {
        if (user.email.includes('john.smith')) {
          user.department = csDept._id;
        } else if (user.email.includes('sarah.johnson')) {
          user.department = mathDept._id;
        }
      } else if (user.role === 'student') {
        if (user.email.includes('michael.brown')) {
          user.department = csDept._id;
        } else if (user.email.includes('emily.davis')) {
          user.department = busDept._id;
        }
      }
      return user;
    });

    // Create users
    const createdUsers = await User.insertMany(updatedUsers);
    console.log(`✅ Created ${createdUsers.length} users`);

    // Update departments with user references
    const adminUser = createdUsers.find(u => u.role === 'admin');
    const csInstructor = createdUsers.find(u => u.email.includes('john.smith'));
    const mathInstructor = createdUsers.find(u => u.email.includes('sarah.johnson'));
    const csStudent = createdUsers.find(u => u.email.includes('michael.brown'));
    const busStudent = createdUsers.find(u => u.email.includes('emily.davis'));

    // Update CS department
    await Department.findByIdAndUpdate(csDept._id, {
      head: csInstructor._id,
      faculty: [csInstructor._id],
      students: [csStudent._id]
    });

    // Update Math department
    await Department.findByIdAndUpdate(mathDept._id, {
      head: mathInstructor._id,
      faculty: [mathInstructor._id]
    });

    // Update Business department
    await Department.findByIdAndUpdate(busDept._id, {
      students: [busStudent._id]
    });

    console.log('✅ Updated department references');

    // Update courses with instructor and department references
    const updatedCourses = courses.map(course => {
      if (course.code === 'CS101' || course.code === 'CS301') {
        course.instructor = csInstructor._id;
        course.department = csDept._id;
      } else if (course.code === 'BUS101') {
        course.instructor = mathInstructor._id; // Using math instructor for business course as example
        course.department = busDept._id;
      }
      return course;
    });

    // Create courses
    const createdCourses = await Course.insertMany(updatedCourses);
    console.log(`✅ Created ${createdCourses.length} courses`);

    // Update departments with course references
    await Department.findByIdAndUpdate(csDept._id, {
      courses: [createdCourses[0]._id, createdCourses[1]._id]
    });

    await Department.findByIdAndUpdate(busDept._id, {
      courses: [createdCourses[2]._id]
    });

    console.log('✅ Updated course references');

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   • ${createdDepartments.length} departments created`);
    console.log(`   • ${createdUsers.length} users created`);
    console.log(`   • ${createdCourses.length} courses created`);
    
    console.log('\n🔑 Default Login Credentials:');
    console.log('   Admin: admin@tatauniversity.edu / Admin@123');
    console.log('   Instructor: john.smith@tatauniversity.edu / Instructor@123');
    console.log('   Student: michael.brown@tatauniversity.edu / Student@123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

// Run seeder if called directly
if (require.main === module) {
  seedData();
}

module.exports = seedData;
