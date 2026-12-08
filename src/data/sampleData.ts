import { OpportunityItem, ShowcaseProject } from "../types/skillora";

export const HERO_IMAGE_PATH =
  "/src/assets/images/hero_skillora_campus_1796664340886.jpg";

export const SAMPLE_SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: "sample-solar-rover",
    title: "Solar-Powered Autonomous Campus Rover",
    author: "Aarav Mehta & Robotics Club",
    institution: "Sample Student Project",
    category: "Hardware",
    description:
      "An autonomous four-wheel rover powered by a 10W monocrystalline solar panel and LiFePO4 battery pack, using an ultrasonic-LiDAR array and ESP32 telemetry to map campus walkways and measure ambient air quality.",
    technologies: ["ESP32", "C++", "LiDAR", "MPPT Solar Charge", "ROS 2"],
    imageUrl: "/src/assets/images/project_solar_rover_1796664341963.jpg",
    submittedAt: "Sample Entry",
    isSample: true,
  },
  {
    id: "sample-sign-translator",
    title: "Edge-AI Sign Language Translator Glove",
    author: "Maya Lin & Embedded Systems Lab",
    institution: "Sample Student Project",
    category: "Hybrid",
    description:
      "A low-latency wearable flex-sensor glove paired with an edge vision camera module that classifies finger spelling gestures on-device and streams spoken captions to a lightweight web companion app.",
    technologies: ["TinyML", "TensorFlow Lite", "Flex Sensors", "Python", "React"],
    imageUrl: "/src/assets/images/project_sign_translator_1796664341918.jpg",
    submittedAt: "Sample Entry",
    isSample: true,
  },
  {
    id: "sample-campus-energy",
    title: "Campus Microgrid Energy Forecaster",
    author: "Elena Rostova",
    institution: "Sample Student Project",
    category: "Software",
    description:
      "Time-series forecasting dashboard that predicts hourly dormitory and lab electricity peaks using weather APIs and historical meter logs, helping student sustainability teams flag unnecessary baseload draw.",
    technologies: ["TypeScript", "React", "FastAPI", "scikit-learn", "PostgreSQL"],
    imageUrl: "/src/assets/images/project_campus_energy_1796664343301.jpg",
    submittedAt: "Sample Entry",
    isSample: true,
  },
  {
    id: "sample-braille-display",
    title: "Open-Hardware Refreshable Braille Reader",
    author: "Daniel Okafor",
    institution: "Sample Student Project",
    category: "Hardware",
    description:
      "A 3D-printed 8-cell tactile Braille display engineered with compact micro-stepper actuators and a custom driver PCB to reduce manufacturing cost under $120 for visually impaired learners.",
    technologies: ["KiCad", "STM32", "3D CAD", "Stepper Actuators", "USB-C HID"],
    imageUrl: "/src/assets/images/project_braille_display_1796664342839.jpg",
    submittedAt: "Sample Entry",
    isSample: true,
  },
];

export const SAMPLE_COVER_PRESETS = [
  {
    label: "Hardware Rover Lab",
    url: "/src/assets/images/project_solar_rover_1796664341963.jpg",
  },
  {
    label: "Edge-AI & Wearable",
    url: "/src/assets/images/project_sign_translator_1796664341918.jpg",
  },
  {
    label: "Software Analytics",
    url: "/src/assets/images/project_campus_energy_1796664343301.jpg",
  },
  {
    label: "PCB & Embedded Device",
    url: "/src/assets/images/project_braille_display_1796664342839.jpg",
  },
];

export const OPPORTUNITY_LISTINGS: OpportunityItem[] = [
  {
    id: "opp-gsoc",
    title: "Google Summer of Code (GSoC)",
    organization: "Google Open Source",
    type: "Internship",
    format: "Remote · Global",
    eligibility: "University students & open-source newcomers (18+)",
    deadlineOrCycle: "Annual Spring/Summer Cycle",
    summary:
      "Work alongside open-source mentoring organizations on a 12+ week programming project with structured mentor reviews and stipends.",
    isSampleData: false,
    verifiedUrl: "https://summerofcode.withgoogle.com/",
  },
  {
    id: "opp-mlh",
    title: "Major League Hacking (MLH) Global Hackathons",
    organization: "Major League Hacking",
    type: "Competition",
    format: "Hybrid & In-Person · Global",
    eligibility: "High school and university students",
    deadlineOrCycle: "Year-round weekend events",
    summary:
      "Official student hackathon league offering weekend hardware and software build sprints, team matching, and technical workshops.",
    isSampleData: false,
    verifiedUrl: "https://mlh.io/",
  },
  {
    id: "opp-github-experts",
    title: "GitHub Campus Experts Program",
    organization: "GitHub Education",
    type: "Mentorship",
    format: "Remote · Campus Leadership",
    eligibility: "Students enrolled in higher education (18+)",
    deadlineOrCycle: "Biannual cohort applications",
    summary:
      "Six-week technical leadership training, direct mentorship, and community event support for students building local developer clubs.",
    isSampleData: false,
    verifiedUrl: "https://education.github.com/experts",
  },
  {
    id: "opp-ieeextreme",
    title: "IEEEXtreme 24-Hour Programming Competition",
    organization: "IEEE",
    type: "Competition",
    format: "Online · Global Teams",
    eligibility: "IEEE Student Members (teams up to 3)",
    deadlineOrCycle: "Annual October Competition",
    summary:
      "Global 24-hour algorithmic problem-solving challenge proctored through university student branches worldwide.",
    isSampleData: false,
    verifiedUrl: "https://ieeextreme.org/",
  },
  {
    id: "opp-sample-embedded",
    title: "Embedded Firmware & IoT Summer Intern",
    organization: "Northbridge Robotics Lab",
    type: "Internship",
    format: "Hybrid · Engineering Track",
    eligibility: "2nd–4th year ECE, CS, or Mechatronics students",
    deadlineOrCycle: "10-Week Summer Cohort",
    summary:
      "Assist hardware engineers with FreeRTOS sensor drivers, CAN bus telemetry logging, and automated benchtop HIL test fixtures.",
    isSampleData: true,
  },
  {
    id: "opp-sample-mentorship",
    title: "Applied ML & Systems Architecture Mentorship",
    organization: "Alumni Engineering Circle",
    type: "Mentorship",
    format: "Virtual · Bi-weekly 1:1",
    eligibility: "Undergraduate & Master's students building capstone projects",
    deadlineOrCycle: "8-Week Semester Pairing",
    summary:
      "Pair with practicing systems and ML engineers for architecture reviews, portfolio feedback, and mock technical interviews.",
    isSampleData: true,
  },
  {
    id: "opp-sample-collab",
    title: "Open Campus Air-Quality Sensor Mesh",
    organization: "Student Sustainability Collective",
    type: "Collaboration",
    format: "Cross-Campus · Open Team",
    eligibility: "Looking for 2 PCB designers, 1 backend dev, 1 data analyst",
    deadlineOrCycle: "Rolling Team Onboarding",
    summary:
      "Student-led hardware and data team deploying solar LoRaWAN environmental nodes across campus rooftops with an open public dataset.",
    isSampleData: true,
  },
  {
    id: "opp-sample-design-challenge",
    title: "Assistive Hardware Innovation Challenge",
    organization: "University Makerspace Alliance",
    type: "Competition",
    format: "On-Campus Demo Day",
    eligibility: "Interdisciplinary student teams (2–4 members)",
    deadlineOrCycle: "Spring Prototype Sprint",
    summary:
      "Build a low-cost physical or digital accessibility prototype under $150 in component cost with feedback from local therapists.",
    isSampleData: true,
  },
];

export const QUICK_COURSE_TOPICS = [
  "Embedded Systems",
  "Machine Learning",
  "Full-Stack TypeScript",
  "Data Structures & Algorithms",
  "Cloud Architecture",
  "PCB Design",
];
