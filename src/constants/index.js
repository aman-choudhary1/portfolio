import {
  mobile,
  backend,
  creator,
  web,
  javascript,
  html,
  css,
  reactjs,
  nodejs,
  mongodb,
  git,
  java,
  next,
  vmeet,
  auctionlens,
  shikshaDrishti,
  shikshaAbhyas,
  levelupOs,
  vmeetCover,
  ecommerceCover,
  tailwind,
  threejs,
} from "../assets";

export const navLinks = [
  {
    id: "about",
    title: "About",
  },
  {
    id: "work",
    title: "Experience",
  },
  {
    id: "skills",
    title: "Skills",
  },
  {
    id: "projects",
    title: "Projects",
  },
  {
    id: "contact",
    title: "Contact",
  },
];

const services = [
  {
    title: "Full Stack Developer",
    icon: web,
    description: "Building scalable web applications end-to-end",
  },
  {
    title: "Backend Engineer",
    icon: backend,
    description: "REST APIs, microservices & database optimization",
  },
  {
    title: "Frontend Developer",
    icon: mobile,
    description: "Modern, responsive & interactive user interfaces",
  },
  {
    title: "AI / ML Enthusiast",
    icon: creator,
    description: "NLP, Transformers & Generative AI exploration",
  },
];

const technologies = [
  { name: "JavaScript", icon: javascript },
  { name: "React JS", icon: reactjs },
  { name: "Next.js", icon: next },
  { name: "Node JS", icon: nodejs },
  { name: "HTML 5", icon: html },
  { name: "CSS 3", icon: css },
  { name: "MongoDB", icon: mongodb },
  { name: "Tailwind", icon: tailwind },
  { name: "Three JS", icon: threejs },
  { name: "git", icon: git },
  { name: "Java", icon: java },
];

const experiences = [
  {
    title: "Software Developer (Project Assistant)",
    company_name: "IIT Bhilai (IBITF)",
    icon: backend,
    iconBg: "#0a192f",
    date: "May 2024 - Present",
    points: [
      "Designed and implemented full stack government platforms using Node.js, Express.js, React.js, and PostgreSQL, serving thousands of users statewide.",
      "Engineered REST APIs and backend services for analytics dashboards enabling real-time data visualization.",
      "Optimized PostgreSQL queries for analytics and reporting systems, improving query performance significantly.",
      "Implemented authentication and secure role-based access control for government applications.",
      "Developed backend serving 50,000+ schools and administrative users across the state.",
    ],
    keyProjects: [
      {
        name: "Teacher Attendance System",
        description: "Worked in the team behind the statewide attendance system for 170,000 teachers. Built its overview dashboard with state-to-school drill-down, a TV kiosk mode for headquarters, ghost-teacher analysis that flags accounts with no attendance, and Excel and CSV reports.",
      },
      {
        name: "Vidya Samiksha Kendra (VSK)",
        description: "Developed dashboards for statewide school performance tracking, enabling real-time analytics and monitoring of 50,000+ schools.",
      },
      {
        name: "Text Book Corporation (TBC)",
        description: "Built analytics and reporting tools to monitor textbook distribution, successfully tracking delivery of 2Cr+ books to 50,000+ schools.",
      },
    ],
  },
];

const education = [
  {
    degree: "B.Tech, Computer Science & Engineering (Lateral Entry)",
    institution: "Bhilai Institute of Technology, Durg",
    period: "2020 - 2023",
    score: "CGPA: 8.3",
    icon: "🎓",
  },
  {
    degree: "Diploma, Computer Science & Engineering",
    institution: "Chhattisgarh Swami Vivekanand Technical University",
    period: "2016 - 2019",
    score: "CGPA: 6.9",
    icon: "📜",
  },
];

const certifications = [
  {
    name: "UI Technologies and Python",
    issuer: "Naresh I Technologies",
    icon: "🏆",
  },
  {
    name: "Cloud Applications with Node.js and React",
    issuer: "IBM",
    icon: "☁️",
  },
];

const projects = [
  {
    name: "AuctionLens",
    description:
      "One search for every government tender, GeM bid and auction in India. Reads public notices from 38 official portals (GeM, CPPP, Defence, MSTC and 33 state e-procurement sites) and de-duplicates 1.3 lakh+ notices, with filters by buyer, state and value, live deadline countdowns, keyword alerts, market insights and an admin console. three.js powers a 3D pulse map of India.",
    tags: [
      { name: "React.js", color: "blue-text-gradient" },
      { name: "TypeScript", color: "blue-text-gradient" },
      { name: "Node.js", color: "green-text-gradient" },
      { name: "PostgreSQL", color: "orange-text-gradient" },
      { name: "Prisma", color: "green-text-gradient" },
      { name: "Three.js", color: "pink-text-gradient" },
    ],
    image: auctionlens,
    source_code_link: "https://github.com/aman-choudhary1/Gem-lance",
  },
  {
    name: "Shiksha Drishti",
    description:
      "Education intelligence platform for Samagra Shiksha Chhattisgarh. Assessments, report cards and learning outcomes for every school in the state, from the state office down to the classroom. Role-based dashboards for state, district, block, cluster, principal and teacher, a 3D district performance heatmap, question bank authoring and Excel report exports.",
    tags: [
      { name: "React.js", color: "blue-text-gradient" },
      { name: "Material UI", color: "blue-text-gradient" },
      { name: "Node.js", color: "green-text-gradient" },
      { name: "PostgreSQL", color: "orange-text-gradient" },
      { name: "Redis", color: "pink-text-gradient" },
      { name: "Three.js", color: "pink-text-gradient" },
    ],
    image: shikshaDrishti,
    source_code_link: "https://github.com/aman-choudhary1/Shiksha-Drishti",
  },
  {
    name: "Shiksha Abhyas",
    description:
      "TET practice platform built with Samagra Shiksha and SCERT Chhattisgarh. Separate portals for admins, teachers, students and parents: bulk Excel question import, a bilingual (Hindi + English) question bank, timed MCQ tests with automatic grading and explanations, study materials, notices and activity reports.",
    tags: [
      { name: "React.js", color: "blue-text-gradient" },
      { name: "Node.js", color: "green-text-gradient" },
      { name: "Express.js", color: "orange-text-gradient" },
      { name: "PostgreSQL", color: "orange-text-gradient" },
      { name: "JWT", color: "pink-text-gradient" },
    ],
    image: shikshaAbhyas,
    source_code_link: "https://github.com/aman-choudhary1/Shiksha-Abhyas",
  },
  {
    name: "LevelUp OS",
    description:
      "A personal operating system for exam preparation, learning and job search. A 60-day exam plan with mocks, roadmaps for DSA, system design and AI, focus sessions, habits and spaced revision, a one-click day planner, a job-application pipeline and analytics computed only from real records.",
    tags: [
      { name: "React.js", color: "blue-text-gradient" },
      { name: "TypeScript", color: "blue-text-gradient" },
      { name: "Redux", color: "pink-text-gradient" },
      { name: "Node.js", color: "green-text-gradient" },
      { name: "Prisma", color: "green-text-gradient" },
      { name: "PostgreSQL", color: "orange-text-gradient" },
    ],
    image: levelupOs,
    source_code_link: "https://github.com/aman-choudhary1/levelupOS",
  },
  {
    name: "Full Stack E-Commerce Platform",
    description:
      "A complete e-commerce application with admin dashboard built using the MERN stack. Features include REST APIs, product management, user authentication, shopping cart, order tracking, and a comprehensive admin panel for managing products, orders, and users.",
    tags: [
      { name: "MongoDB", color: "green-text-gradient" },
      { name: "Express.js", color: "orange-text-gradient" },
      { name: "React.js", color: "blue-text-gradient" },
      { name: "Node.js", color: "green-text-gradient" },
    ],
    image: ecommerceCover,
    source_code_link: "https://github.com/aman-choudhary1/mern-ecommerce",
  },
  {
    name: "VMeet - Virtual Meeting Platform",
    description:
      "A real-time virtual meeting platform enabling video communication, one-on-one and group meetings, real-time chat, and screen sharing. Built with WebRTC for peer-to-peer video, Firebase for secure authentication and real-time user interaction.",
    tags: [
      { name: "React.js", color: "blue-text-gradient" },
      { name: "Firebase", color: "orange-text-gradient" },
      { name: "WebRTC", color: "pink-text-gradient" },
    ],
    image: vmeetCover,
    source_code_link: "https://github.com/aman-choudhary1/vmeet",
  },
];

/* Years since joining IIT Bhilai (May 2024), rounded down to the nearest half */
const CAREER_START = new Date(2024, 4, 1);
const yearsSinceStart = (Date.now() - CAREER_START) / (365.25 * 24 * 60 * 60 * 1000);
const yearsExperience = `${Math.floor(yearsSinceStart * 2) / 2}+`;

const stats = [
  { value: yearsExperience, label: "Years Experience" },
  { value: "50K+", label: "Users Served" },
  { value: "5+", label: "Projects Built" },
  { value: "2Cr+", label: "Books Tracked" },
];

const socialLinks = {
  github: "https://github.com/aman-choudhary1",
  linkedin: "https://www.linkedin.com/in/aman-choudhary-13b79b16a",
  resume: "/Aman-Choudhary-Resume.pdf",
  email: "aman.choudhary7722@gmail.com",
  phone: "7000081495",
};

export { services, technologies, experiences, education, certifications, projects, stats, yearsExperience, socialLinks };