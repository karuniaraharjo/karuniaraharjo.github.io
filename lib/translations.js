import starter from "./starter.json";

const defaultEnglish = {
  profile: {
    intro: "Informatics student interested in web development, AI, and graphic design.",
    bio: "I am an Informatics student at UIN K.H. Abdurrahman Wahid Pekalongan with an interest in programming and artificial intelligence. My experience with HTML, CSS, JavaScript, and PHP has shaped my goal of building AI and web-based solutions. I also enjoy graphic design and creating intuitive user interfaces.",
    alt: "Portrait of Karunia Raharjo",
    primaryLabel: "View projects",
    secondaryLabel: "Get in touch",
  },
  settings: {
    description: "Karunia Raharjo's portfolio. Informatics student interested in web development, AI, and graphic design.",
    contactIntro: "Get in touch by email or find me on social media.",
  },
  sections: {
    projects: { title: "Projects" },
    about: { title: "About" },
    education: { title: "Education" },
    skills: { title: "Skills" },
    certificates: { title: "Certificates" },
    contacts: { title: "Contact" },
  },
  projects: {
    portfolio: {
      title: "Personal Website",
      description: "My personal portfolio showcasing my profile, education, skills, and certificates.",
    },
  },
  education: {
    uin: { description: "Informatics", detail: "August 2024 to present" },
    smk: { detail: "July 2021 to May 2024" },
  },
  categories: {
    language: { title: "Languages & Web Fundamentals" },
    design: { title: "Design" },
  },
  certificates: {
    "dicoding-dasar-ai": { title: "AI Fundamentals" },
    "sertif-dasar-web": { title: "Web Programming Fundamentals" },
    "sertif-dasar-js": { title: "JavaScript Fundamentals" },
    okm: { title: "OKM Training" },
  },
};

export const publicLabels = {
  id: {
    language: "Bahasa website", home: "Beranda", navigation: "Navigasi utama",
    profile: "Profil", demo: "Lihat demo", repository: "Repositori",
    otherSkills: "Lainnya", openCertificate: "Buka gambar sertifikat", verify: "Verifikasi",
    showMore: "Lihat lainnya", showLess: "Tampilkan lebih sedikit",
    caseStudy: "Lihat studi kasus", problem: "Masalah", solution: "Solusi", result: "Hasil",
  },
  en: {
    language: "Website language", home: "Home", navigation: "Main navigation",
    profile: "Profile", demo: "View demo", repository: "Repository",
    otherSkills: "Other", openCertificate: "Open certificate image", verify: "Verify",
    showMore: "View more", showLess: "Show less",
    caseStudy: "View case study", problem: "Problem", solution: "Solution", result: "Result",
  },
};

export const translatableFields = {
  profile: ["name", "role", "intro", "bio", "alt", "primaryLabel", "secondaryLabel"],
  settings: ["brand", "title", "description", "footer", "contactIntro"],
  sections: ["title"],
  projects: ["title", "description", "problem", "solution", "result", "detail", "alt"],
  education: ["title", "description", "detail"],
  categories: ["title"],
  certificateCategories: ["title"],
  skills: ["title", "alt"],
  certificates: ["title", "detail", "alt"],
  contacts: ["title", "detail"],
};

export function englishText(group, item, field) {
  const explicit = item.en?.[field];
  if (typeof explicit === "string" && explicit.trim()) return explicit.trim();

  const original = Array.isArray(starter[group])
    ? starter[group].find(({ id }) => id === item.id)
    : starter[group];
  const defaults = item.id ? defaultEnglish[group]?.[item.id] : defaultEnglish[group];
  if (original?.[field] === item[field] && defaults?.[field]) return defaults[field];

  // Certificate images usually use the original title as their alternative text.
  if (group === "certificates" && field === "alt" && item.alt === item.title) {
    return englishText(group, item, "title");
  }
  return item[field];
}

export function translateDocument(document, language) {
  if (language !== "en") return document;

  function translateItem(group, item) {
    const localized = { ...item };
    for (const field of translatableFields[group] ?? []) {
      localized[field] = englishText(group, item, field);
    }
    return localized;
  }

  return Object.fromEntries(Object.entries(document).map(([group, value]) => [
    group, Array.isArray(value) ? value.map((item) => translateItem(group, item)) : translateItem(group, value),
  ]));
}
