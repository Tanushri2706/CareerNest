import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Job from './models/Job.js';
import Application from './models/Application.js';
import connectDB from './config/db.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    console.log('[Seed] Clearing existing collections...');
    await User.deleteMany();
    await Job.deleteMany();
    await Application.deleteMany();

    console.log('[Seed] Creating initial users...');
    const user1 = await User.create({
      name: 'John Explorer',
      email: 'john@example.com',
      password: 'password123',
      phone: '9876543210',
      role: 'user',
      profile: {
        skills: ['React.js', 'Web3', 'CSS Grid', 'JavaScript', 'Node.js'],
        resumeAttached: true,
        resumeUrl: 'https://example.com/resumes/john_doe.pdf',
        bio: 'Quantum Tech Operator and Frontend Explorer.'
      }
    });

    const employer1 = await User.create({
      name: 'Sarah Recruiter',
      email: 'employer@example.com',
      password: 'password123',
      phone: '9876543211',
      role: 'employer',
      profile: {
        skills: ['Talent Sourcing', 'People Ops', 'Neural Sync'],
        resumeAttached: false,
        bio: 'Lead Recruiter at Aetherial Labs & Singularity Corp.'
      }
    });

    const admin1 = await User.create({
      name: 'System Admin',
      email: 'admin@example.com',
      password: 'password123',
      phone: '9876543212',
      role: 'admin',
      profile: {
        skills: ['System Security', 'Cluster Ops'],
        resumeAttached: false,
        bio: 'Portal Hub Administrator.'
      }
    });

    console.log('[Seed] Creating initial jobs...');
    const sampleJobs = [
      {
        title: 'Frontend Developer',
        company: 'Aetherial Labs',
        category: 'Frontend',
        location: 'New Delhi, India',
        salary: '$130,000 - $160,000',
        jobType: 'Full Time',
        experience: '2-4 Years',
        description:
          'Design and implement reactive, glassmorphic interfaces for decentralized spatial applications using React.js and CSS Grid.',
        skills: ['React.js', 'Web3', 'Holographics', 'CSS Grid'],
        tags: ['React.js', 'Web3', 'Holographics', 'CSS Grid'],
        postedBy: employer1._id
      },
      {
        title: 'Backend Developer',
        company: 'Singularity Corp',
        category: 'Backend',
        location: 'Mumbai, India',
        salary: '$150,000 - $190,000',
        jobType: 'Full Time',
        experience: '3-5 Years',
        description:
          'Architect low-latency neural data synchronizers and secure blockchain contracts using Node.js and Rust APIs.',
        skills: ['Node.js', 'Rust', 'gRPC', 'WebSockets'],
        tags: ['Node.js', 'Rust', 'gRPC', 'WebSockets'],
        postedBy: employer1._id
      },
      {
        title: 'HR Executive',
        company: 'Nova Recruiters',
        category: 'HR',
        location: 'Pune, India',
        salary: '$90,000 - $110,000',
        jobType: 'Full Time',
        experience: '1-3 Years',
        description:
          'Audit automated AI interview pipelines and manage neural synchronizations for talent acquisition.',
        skills: ['AI Sourcing', 'Recruiting', 'Sync Audits', 'People Ops'],
        tags: ['AI Sourcing', 'Recruiting', 'Sync Audits', 'People Ops'],
        postedBy: employer1._id
      },
      {
        title: 'UI/UX Designer',
        company: 'Chronos Design Studio',
        category: 'UI/UX',
        location: 'Bangalore, India',
        salary: '$120,000 - $150,000',
        jobType: 'Remote',
        experience: '2+ Years',
        description:
          'Draft quantum-leap mockup frameworks and configure smooth anti-gravity animation curves for cross-device viewports.',
        skills: ['Figma', 'Motion Curves', 'Aesthetics', 'CSS Transitions'],
        tags: ['Figma', 'Motion Curves', 'Aesthetics', 'CSS Transitions'],
        postedBy: employer1._id
      },
      {
        title: 'Data Analyst',
        company: 'Nebula Solutions',
        category: 'Data Science',
        location: 'Hyderabad, India',
        salary: '$110,000 - $140,000',
        jobType: 'Full Time',
        experience: 'Fresher',
        description:
          'Inspect multi-dimensional quantum stream arrays and construct visual pipelines reporting pipeline efficiency.',
        skills: ['Python', 'Tableau', 'Quantum Stream', 'SQL Data'],
        tags: ['Python', 'Tableau', 'Quantum Stream', 'SQL Data'],
        postedBy: employer1._id
      },
      {
        title: 'Full Stack Engineer',
        company: 'CyberPulse Tech',
        category: 'Development',
        location: 'Remote',
        salary: '$160,000 - $200,000',
        jobType: 'Remote',
        experience: '3-6 Years',
        description:
          'Build end-to-end cloud platforms with Node.js, Express, MongoDB and React micro-frontends.',
        skills: ['React.js', 'Node.js', 'MongoDB', 'Express.js'],
        tags: ['React.js', 'Node.js', 'MongoDB', 'Express.js'],
        postedBy: employer1._id
      }
    ];

    const createdJobs = await Job.insertMany(sampleJobs);

    console.log('[Seed] Creating sample application...');
    await Application.create({
      job: createdJobs[0]._id,
      applicant: user1._id,
      coverLetter: 'I am extremely excited to contribute to Aetherial Labs as a Frontend Developer.',
      resume: user1.profile.resumeUrl,
      status: 'Under Review'
    });

    console.log('----------------------------------------------------');
    console.log('[Seed Success] Database populated successfully!');
    console.log('Sample Accounts Created:');
    console.log(' 1) Applicant: john@example.com / password123 (Role: user)');
    console.log(' 2) Employer:  employer@example.com / password123 (Role: employer)');
    console.log(' 3) Admin:     admin@example.com / password123 (Role: admin)');
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error(`[Seed Error] ${error.message}`);
    process.exit(1);
  }
};

seedData();
