import type {
  Profile,
  Project,
  Skill,
  SkillCategory,
  Experience,
  Education,
  Achievement,
  Resume,
  SocialLink,
} from "./types";

/**
 * Original portfolio content used ONLY for read-only public preview when
 * Supabase environment variables are not configured yet.
 * NEVER used in Admin CMS, NEVER used to mask database errors, and NEVER used
 * when Supabase is connected and simply returns an empty table.
 */
export const PREVIEW_PROFILE: Profile = {
  id: "a0000000-0000-0000-0000-000000000001",
  full_name: "Thirukailash.R.N.",
  title: "BCA Student | Front-End Developer | Full-Stack Developer",
  bio: 'Driven full-stack developer and BCA student passionate about engineering resilient, high-performance web applications and fluid digital experiences. Anchored by the martial arts philosophy of "Discipline Beyond Code," I bring rigorous problem-solving, structured design systems, and steadfast consistency to every software initiative.',
  short_intro:
    "Building performant, accessible, and scalable digital solutions with modern web engineering and unyielding discipline.",
  location: "Chennai, Tamil Nadu, India",
  email: "thirukailashdevil@gmail.com",
  brand_statement: "Discipline Beyond Code",
  avatar_url: null,
  hero_badge: "Available for Internships & Projects",
  availability_status: "available",
  created_at: "",
  updated_at: "",
};

export const PREVIEW_PROJECTS: Project[] = [
  {
    id: "b0000000-0000-0000-0000-000000000001",
    title: "KOMS – Karate Organization Management System",
    slug: "koms-karate-organization-management-system",
    category: "Professional",
    short_description:
      "A digital dojo management platform designed to simplify student registration, attendance tracking, fee management, and student record administration.",
    full_description:
      "KOMS (Karate Organization Management System) is an enterprise-grade digital dojo operations hub developed to modernize traditional martial arts school administration. The platform streamlines student admissions, monitors belt progression examinations, maintains historical attendance records, and automates fee schedule tracking. Built with data security and operational speed at its core, KOMS bridges traditional dojo culture with streamlined digital workflows.",
    cover_image_url:
      "https://images.unsplash.com/photo-1555597673-b21d5c935865?auto=format&fit=crop&w=1200&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1555597673-b21d5c935865?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1200&q=80",
    ],
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS", "Supabase Auth"],
    features: [
      "Student dojo registration and automated member profiles",
      "Kyū/Dan belt progression tracking and examination logs",
      "Attendance ledger with QR check-in support",
      "Subscription and fee management with automated invoice alerts",
      "Role-based permissions for instructors, administrators, and students",
    ],
    objective:
      "Eliminate paper-heavy administrative bottlenecks for traditional martial arts academies while ensuring high record fidelity and real-time student analytics.",
    github_url: null,
    demo_url: null,
    dev_status: "Completed",
    status: "published",
    is_featured: true,
    display_order: 1,
    created_at: "",
    updated_at: "",
  },
  {
    id: "b0000000-0000-0000-0000-000000000002",
    title: "Route NH",
    slug: "route-nh",
    category: "Professional",
    short_description:
      "A navigation-focused project designed to help users explore routes, access navigation information, and make journeys easier.",
    full_description:
      "Route NH is an intuitive route discovery and travel intelligence platform engineered to simplify inter-city and highway transit. Incorporating geo-mapping coordinates, landmark identification, and highway amenities indexing, the application gives drivers clarity on upcoming waypoints, tolls, rest areas, and emergency assistance hubs.",
    cover_image_url:
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1200&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1200&q=80",
    ],
    technologies: ["React", "Mapbox GL", "Node.js", "Express", "Tailwind CSS"],
    features: [
      "Interactive highway route plotting with real-time waypoint estimation",
      "Comprehensive rest-stop, fuel, and charging station directory",
      "Offline route map downloads for remote highway corridors",
      "Emergency helpline integration and location beacon transmission",
    ],
    objective:
      "Empower road travelers with actionable, distilled route guidance that prioritizes safety, convenience, and low-distraction usability.",
    github_url: null,
    demo_url: null,
    dev_status: "In Progress",
    status: "published",
    is_featured: true,
    display_order: 2,
    created_at: "",
    updated_at: "",
  },
  {
    id: "b0000000-0000-0000-0000-000000000003",
    title: "Zoloverse",
    slug: "zoloverse",
    category: "Professional",
    short_description:
      "A digital services platform offering full-stack web development and UI/UX design services, with project showcases and service registration functionality.",
    full_description:
      "Zoloverse serves as the digital agency portfolio and client acquisition engine for modern creative digital solutions. Featuring immersive animations, high-converting service intake forms, and case-study breakdowns, Zoloverse acts as a streamlined agency front-desk connecting business owners directly to tailored development packages.",
    cover_image_url:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    ],
    technologies: ["Next.js", "Framer Motion", "Tailwind CSS", "Supabase", "Server Actions"],
    features: [
      "Dynamic service catalog with transparent delivery deliverables",
      "Interactive client onboarding and design specification questionnaires",
      "Real-time booking and project consultation scheduler",
      "Rich interactive case-study presentations with before-after comparisons",
    ],
    objective:
      "Deliver a high-trust agency platform that turns curious site visitors into qualified development and design consultations.",
    github_url: null,
    demo_url: null,
    dev_status: "Completed",
    status: "published",
    is_featured: true,
    display_order: 3,
    created_at: "",
    updated_at: "",
  },
  {
    id: "b0000000-0000-0000-0000-000000000004",
    title: "Lumina Soaps – E-Commerce Platform",
    slug: "lumina-soaps-ecommerce",
    category: "Professional",
    short_description:
      "An e-commerce platform for a handmade soap brand, featuring product discovery and a smooth, user-friendly online shopping experience.",
    full_description:
      "Lumina Soaps is an artisanal e-commerce storefront dedicated to organic, handcrafted skincare products. The solution features sensory product storytelling, ingredient transparency filters, persistent cart state, and a friction-free checkout flow designed to showcase craft batch quality.",
    cover_image_url:
      "https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=1200&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=1200&q=80",
    ],
    technologies: ["Next.js", "React", "Tailwind CSS", "Stripe", "PostgreSQL"],
    features: [
      "Clean aesthetic catalog with skin-type filtering and herbal ingredient matrices",
      "Animated quick-add cart drawer with live subtotal calculation",
      "Customer review submission with verified buyer indicators",
      "Responsive mobile checkout optimized for rapid payment completion",
    ],
    objective:
      "Build an authentic, high-converting digital storefront that mirrors the serene, organic craftsmanship of artisan soap making.",
    github_url: null,
    demo_url: null,
    dev_status: "Completed",
    status: "published",
    is_featured: true,
    display_order: 4,
    created_at: "",
    updated_at: "",
  },
  {
    id: "b0000000-0000-0000-0000-000000000005",
    title: "Personal Expense Tracker",
    slug: "personal-expense-tracker",
    category: "Personal",
    short_description:
      "A personal finance management application that helps users record daily expenses, organize transactions, track spending patterns, and manage budgets.",
    full_description:
      "Personal Expense Tracker is a responsive web application designed for personal fiscal awareness and budgeting hygiene. Built with interactive charting, categoric breakdown rings, and cashflow reports, it turns granular day-to-day transactions into clear, actionable financial intelligence.",
    cover_image_url:
      "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80",
    ],
    technologies: ["React", "TypeScript", "Chart.js", "Tailwind CSS", "Supabase"],
    features: [
      "Instant transaction recording with custom tags and recurring bill flags",
      "Interactive category distribution charts and monthly burn-rate analytics",
      "Custom threshold alerts for discretionary spending ceilings",
      "CSV export and automated monthly financial summaries",
    ],
    objective:
      "Help users take command of their financial trajectory through disciplined, intuitive transaction tracking.",
    github_url: null,
    demo_url: null,
    dev_status: "Completed",
    status: "published",
    is_featured: true,
    display_order: 5,
    created_at: "",
    updated_at: "",
  },
];

export const PREVIEW_SKILL_CATEGORIES: SkillCategory[] = [
  { id: "c1", name: "Frontend Development", display_order: 1, created_at: "" },
  { id: "c2", name: "Backend Development", display_order: 2, created_at: "" },
  { id: "c3", name: "Programming Languages", display_order: 3, created_at: "" },
  { id: "c4", name: "Frameworks & Libraries", display_order: 4, created_at: "" },
  { id: "c5", name: "Database Management", display_order: 5, created_at: "" },
  { id: "c6", name: "Development Tools", display_order: 6, created_at: "" },
  { id: "c7", name: "UI/UX Design", display_order: 7, created_at: "" },
];

export const PREVIEW_SKILLS: Skill[] = [
  { id: "s1", category_id: "c1", category_name: "Frontend Development", name: "React.js", icon: "Atom", is_featured: true, display_order: 1, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s2", category_id: "c1", category_name: "Frontend Development", name: "Next.js App Router", icon: "Globe", is_featured: true, display_order: 2, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s3", category_id: "c1", category_name: "Frontend Development", name: "Tailwind CSS", icon: "Palette", is_featured: true, display_order: 3, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s4", category_id: "c1", category_name: "Frontend Development", name: "Framer Motion", icon: "Sparkles", is_featured: true, display_order: 4, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s5", category_id: "c2", category_name: "Backend Development", name: "Node.js", icon: "Server", is_featured: true, display_order: 1, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s6", category_id: "c2", category_name: "Backend Development", name: "Express.js", icon: "Workflow", is_featured: false, display_order: 2, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s7", category_id: "c2", category_name: "Backend Development", name: "RESTful APIs", icon: "Network", is_featured: true, display_order: 3, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s8", category_id: "c3", category_name: "Programming Languages", name: "TypeScript", icon: "FileCode", is_featured: true, display_order: 1, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s9", category_id: "c3", category_name: "Programming Languages", name: "JavaScript (ES6+)", icon: "FileJson", is_featured: true, display_order: 2, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s10", category_id: "c3", category_name: "Programming Languages", name: "SQL", icon: "Database", is_featured: false, display_order: 3, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s11", category_id: "c5", category_name: "Database Management", name: "PostgreSQL", icon: "Database", is_featured: true, display_order: 1, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s12", category_id: "c5", category_name: "Database Management", name: "Supabase & RLS", icon: "Zap", is_featured: true, display_order: 2, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s13", category_id: "c6", category_name: "Development Tools", name: "Git & GitHub", icon: "GitBranch", is_featured: true, display_order: 1, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s14", category_id: "c6", category_name: "Development Tools", name: "Vercel Cloud", icon: "Cloud", is_featured: true, display_order: 2, is_enabled: true, created_at: "", updated_at: "" },
  { id: "s15", category_id: "c7", category_name: "UI/UX Design", name: "Figma Wireframing", icon: "Figma", is_featured: false, display_order: 1, is_enabled: true, created_at: "", updated_at: "" },
];

export const PREVIEW_EXPERIENCES: Experience[] = [
  {
    id: "e1",
    position: "Software Development Intern",
    organization: "Zovial Imperium Private Limited",
    org_logo_url: null,
    employment_type: "Internship",
    start_date: "July 2026",
    end_date: "August 2026",
    is_current: false,
    description:
      "Contributed to core frontend and full-stack web modules, collaborating with cross-functional development teams on customer-facing interfaces and backend integrations.",
    responsibilities: [
      "Engineered performant, responsive user interfaces adhering to strict brand design systems",
      "Integrated backend REST endpoints with optimized client-side state handling and caching",
      "Participated in code reviews, bug remediation, and automated cross-browser testing suites",
      "Documented component libraries and API interaction contracts for engineering team members",
    ],
    display_order: 1,
    is_visible: true,
    created_at: "",
    updated_at: "",
  },
  {
    id: "e2",
    position: "President – Department Coding Club",
    organization: "Department of Computer Applications",
    org_logo_url: null,
    employment_type: "Leadership",
    start_date: "August 2025",
    end_date: "Present",
    is_current: true,
    description:
      "Leading the student developer community, spearheading technical workshops, coding bootcamps, and hackathon teams to foster engineering excellence across the department.",
    responsibilities: [
      "Directing weekly technical workshops on modern web technologies, Git, and data structures",
      "Organized departmental hackathons and peer mentoring initiatives for junior developers",
      "Mentored 60+ students in full-stack project building and competitive programming fundamentals",
      "Coordinated guest seminars with industry engineering leaders and alumni",
    ],
    display_order: 2,
    is_visible: true,
    created_at: "",
    updated_at: "",
  },
];

export const PREVIEW_EDUCATION: Education[] = [
  {
    id: "d1",
    institution: "Prince Shri Venkateshwara Arts and Science College",
    degree: "Bachelor of Computer Applications (BCA)",
    department: "Department of Computer Applications",
    start_year: "2024",
    graduation_year: "2027",
    current_status: "Expected Graduation: 2027",
    description:
      "Comprehensive undergraduate curriculum covering software engineering, relational databases, data structures, algorithms, object-oriented programming, and web architectures.",
    institution_logo_url: null,
    display_order: 1,
    is_visible: true,
    created_at: "",
    updated_at: "",
  },
];

export const PREVIEW_ACHIEVEMENTS: Achievement[] = [
  {
    id: "a1",
    title: "1st Dan Black Belt",
    category: "Martial Arts",
    description:
      'Awarded the prestigious 1st Dan Black Belt in International Shorin-Ryu Karate after rigorous multi-year training, mastering traditional Katas, Kumite, and the disciplined mental fortitude that drives "Discipline Beyond Code."',
    date: "2024",
    organization: "International Shorin-Ryu Karate Federation",
    certificate_url: null,
    photos: [],
    is_featured: true,
    display_order: 1,
    is_visible: true,
    created_at: "",
    updated_at: "",
  },
  {
    id: "a2",
    title: "Two-time State Championship Winner",
    category: "Martial Arts & Athletics",
    description:
      "Clinched Gold medal honors across two consecutive State-level Karate Tournaments, demonstrating peak tactical agility, competitive focus, and disciplined execution.",
    date: "2023 – 2024",
    organization: "State Karate Championship Association",
    certificate_url: null,
    photos: [],
    is_featured: true,
    display_order: 2,
    is_visible: true,
    created_at: "",
    updated_at: "",
  },
];

export const PREVIEW_RESUME: Resume = {
  id: "r1",
  title: "Thirukailash.R.N. – Professional Resume",
  file_url: "/resume/thirukailash-resume.pdf",
  file_size: "Placeholder PDF",
  version: "2026.1",
  is_active: true,
  is_visible: true,
  created_at: "",
  updated_at: "",
};

export const PREVIEW_SOCIAL_LINKS: SocialLink[] = [
  {
    id: "sl1",
    platform: "GitHub",
    url: "https://github.com/thirukailashdevil-cloud",
    icon: "Github",
    display_order: 1,
    is_visible: true,
    created_at: "",
  },
  {
    id: "sl5",
    platform: "Email",
    url: "mailto:thirukailashdevil@gmail.com",
    icon: "Mail",
    display_order: 2,
    is_visible: true,
    created_at: "",
  },
];

export const PREVIEW_SETTINGS: Record<string, any> = {
  branding: {
    site_name: "Thirukailash.R.N.",
    logo_text: "RT",
    logo_url: null,
    logo_storage_path: null,
    tagline: "Discipline Beyond Code",
    footer_credit: "Designed & Engineered by Thirukailash.R.N. All rights reserved.",
  },
  theme: {
    default_theme: "dark",
    allow_theme_switch: true,
  },
  hero: {
    eyebrow: "DISCIPLINE BEYOND CODE",
    title: "Thirukailash.R.N.",
    highlighted_phrase: "Full-Stack Developer & Martial Artist",
    subtitle:
      "BCA Student crafting high-performance, resilient web solutions with precision, modern full-stack technologies, and unwavering discipline.",
    cta_projects_label: "View Projects",
    cta_resume_label: "Download Resume",
    cta_contact_label: "Get in Touch",
  },
  sections: {
    hero: { enabled: true, order: 1, title: "Hero" },
    about: { enabled: true, order: 2, title: "About Me", subtitle: "Philosophy, background, and dedication" },
    featured_projects: { enabled: true, order: 3, title: "Featured Projects", subtitle: "Selected software systems and web engineering" },
    skills: { enabled: true, order: 4, title: "Technical Skills", subtitle: "Engineering toolkit and domain proficiency" },
    experience: { enabled: true, order: 5, title: "Professional Experience", subtitle: "Internships, community leadership, and roles" },
    achievements: { enabled: true, order: 6, title: "Achievements", subtitle: "Black belt accolades & competitive triumphs" },
    contact_cta: { enabled: true, order: 7, title: "Let's Build Something Exceptional", subtitle: "Open for full-time opportunities, internships, and freelance projects" },
  },
  seo: {
    meta_title: "Thirukailash.R.N. – Developer Portfolio | Discipline Beyond Code",
    meta_description:
      "Official developer portfolio of Thirukailash.R.N. — Full-Stack Developer, BCA Student, 1st Dan Black Belt in Shorin-Ryu Karate. Based in Chennai, India.",
    keywords:
      "Thirukailash.R.N., Thirukailash, Full-Stack Developer, Next.js, React, TypeScript, Chennai, BCA, Karate Black Belt",
  },
};
