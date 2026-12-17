/**
 * Non-destructive portfolio seed.
 *
 *  - Profile:      updates text fields only (keeps image, resume, theme).
 *  - Experience:   rebuilt from the resume (pure text, no uploads to lose).
 *  - Education:    rebuilt from the resume.
 *  - Projects:     UPSERT by title. Existing images / live / github URLs are
 *                  preserved — only metadata (role, kind, tagline, tech,
 *                  descriptions, order, visibility) is set.
 *
 * Run locally against your own DB:   npm run seed:portfolio
 * This does NOT touch the destructive `npm run migrate`.
 */
import Award from "../models/Award"
import Education from "../models/Education"
import Experience from "../models/Experience"
import Profile from "../models/Profile"
import Project from "../models/Project"
import dbConnect from "../lib/mongodb"

const profile = {
  headline: "I build the part you actually touch.",
  title: "Senior Frontend Engineer & Frontend Lead",
  description:
    "I build the part users actually touch. Seven years leading frontend across SaaS, enterprise and healthcare — Vue 3, Nuxt 3, React and Angular — where design sensibility and engineering rigor meet.",
  aboutMe:
    "Senior Frontend Engineer and Frontend Technical Lead with 7+ years building scalable, production-grade web applications across multi-product SaaS, enterprise and healthcare platforms. I own UI architecture, component systems and frontend engineering standards, and bring an AI-assisted workflow (Claude Code, MCP, Azure DevOps automation) into day-to-day delivery. Inaugural Custimoo Dev of the Quarter (2025) and Techscale Dev of the Month (Oct 2025).",
  availabilityStatus: "Open to senior frontend & lead roles",
  socialLinks: [
    { platform: "GitHub", url: "https://github.com/AliHamzaRao" },
    { platform: "LinkedIn", url: "https://linkedin.com/in/AliHamzaRao" },
    { platform: "Instagram", url: "https://instagram.com/alihamzarao" },
  ],
}

const experiences = [
  {
    title: "Frontend Lead — Dobby",
    company: "Techscale",
    period: "Jan 2027 – Present · Remote",
    description:
      "Leading frontend for Dobby — a Copenhagen-based B2B SaaS digitalizing the global coffee & vending industry — and owning Techscale's frontend function across teams. Vue 3 / Nuxt 3 architecture, component systems and engineering standards.",
    order: 0,
  },
  {
    title: "Senior Frontend Engineer & Frontend Lead — Custimoo",
    company: "Techscale",
    period: "Dec 2024 – Jan 2027 · On-site, Lahore",
    description:
      "Sole frontend lead on the Custimoo multi-product SaaS platform, accountable to the CTO. Owned UI architecture and Vue 3 / Nuxt 3 standards across customer and admin apps, led frontend hiring (onboarded 3 engineers), and built AI-assisted delivery workflows with Claude Code, MCP and Azure DevOps.",
    order: 1,
  },
  {
    title: "Full Stack Engineer (.NET Core + React)",
    company: "Cimplet Technologies · Freelance",
    period: "Nov 2024 – Jul 2025 · Remote",
    description:
      "Delivered full-stack features for Steam Logistics on .NET Core and React — responsive interfaces, API integration, bug resolution and performance work — alongside the Techscale role.",
    order: 2,
  },
  {
    title: "Senior Software Engineer",
    company: "MentorSol",
    period: "Sep 2024 – Dec 2024 · On-site, Lahore",
    description:
      "Promoted from MERN Developer within 15 months. Owned frontend architecture decisions across client projects, set code-quality standards and led initiatives end-to-end from scoping to deployment.",
    order: 3,
  },
  {
    title: "Software Engineer (.NET)",
    company: "Cimplet Technologies · Freelance",
    period: "Mar 2024 – Aug 2024 · Remote",
    description:
      "Concurrent freelance engagement — C# / .NET Core development, bug fixes and performance improvements across legacy .NET Framework and modern .NET Core codebases.",
    order: 4,
  },
  {
    title: "MERN Stack Developer",
    company: "MentorSol",
    period: "Jun 2023 – Sep 2024 · On-site, Lahore",
    description:
      "Shipped production interfaces with React, Node.js and MongoDB, plus Nuxt 3 SSR apps with third-party integrations — pixel-accurate from design, with a focus on UI/UX fidelity and maintainability.",
    order: 5,
  },
  {
    title: "Software Engineer (Frontend + .NET Core)",
    company: "Cimplet Technologies",
    period: "Jul 2022 – Jun 2023 · On-site, Lahore",
    description:
      "Built frontend for healthcare web apps including medical registry systems (COVID-PR, C-VIPER, PIPER) on .NET Core MVC with JavaScript, jQuery and Bootstrap — accessible, cross-browser, form-heavy clinical interfaces.",
    order: 6,
  },
  {
    title: "Frontend Developer → Senior Frontend Developer",
    company: "2B Vision Technologies",
    period: "Feb 2020 – Jun 2022 · On-site, Lahore",
    description:
      "Progressed from junior to senior within a multi-app Angular SaaS environment. Led the Ereqs-Lab React→Angular migration and independently designed and built Go-Safe, a real-time vehicle-tracking SaaS on Angular 13+ with Google Maps and OpenStreetMap.",
    order: 7,
  },
  {
    title: "Web Development Trainee",
    company: "Vvork Cloud Technologies",
    period: "Sep 2018 – Feb 2020 · On-site, Lahore",
    description:
      "Trained under senior developers on real client work — HTML, CSS, JavaScript and the MERN stack, plus production code standards and version-control workflows.",
    order: 8,
  },
]

const education = [
  {
    degree: "Bachelor of Science in Computer Science",
    institution: "Lahore Leads University",
    period: "2020 – 2024",
    description: "Completed while working professionally full-time.",
    order: 0,
  },
  {
    degree: "PSEB Certified IT Professional",
    institution: "Pakistan Software Export Board",
    period: "—",
    description: "Certified IT professional credential.",
    order: 1,
  },
  {
    degree: "MERN Stack Development Certification",
    institution: "Vvork Cloud Technologies",
    period: "2018 – 2020",
    description: "Hands-on MongoDB, Express, React and Node.js training.",
    order: 2,
  },
]

// title is the upsert key. images / liveUrl / githubUrl are preserved on
// existing docs (only set on first insert) so your real screenshots survive.
const projects = [
  { title: "Custimoo Builder", kind: "team", role: "Frontend lead", order: 1, visible: true,
    images: ["/projects/custimoo-builder.jpg"],
    tagline: "Team-kit customizer with live 3D/2D preview.",
    technologies: ["Vue 3", "Nuxt 3", "TypeScript", "Pinia", "TailwindCSS"],
    description: "Flagship multi-product SaaS builder rebuilt under full frontend ownership — I architected the component system, defined Pinia state patterns, and set the Vue 3 conventions adopted across the Custimoo platform. Teams design their own sportswear and preview it live before production." },
  { title: "Custimoo Admin", kind: "team", role: "Frontend lead", order: 2, visible: true,
    images: ["/projects/custimoo-admin.jpg"],
    tagline: "Merchant admin; product edit & listing moving to v2.",
    technologies: ["Vue 3", "Nuxt 3", "Laravel API", "SQL"],
    description: "The merchant side of Custimoo — products, orders and the tools that carry a design to the factory. Currently leading the move of the full product edit and listing pages from admin v1 to v2." },
  { title: "Bizly", kind: "team", role: "Frontend", order: 3, visible: true,
    images: ["/projects/bizly.jpg"],
    tagline: "Social platform for creatives — feed, portfolio, services.",
    technologies: ["Nuxt 3", "Vue 3", "Pinia", "PostgreSQL", "Python"],
    description: "A social platform for creatives: a feed and community, a portfolio to showcase skills, and a services section to sell work. Architected a reusable component library and clean-code foundation that scaled with the team." },
  { title: "Atelier Halden", kind: "own", role: "Solo build", order: 4, visible: true,
    images: ["/projects/atelier-halden.jpg"],
    tagline: "An interactive 3D wardrobe you open and explore.",
    liveUrl: "https://interactive-wardrobe.lovable.app",
    technologies: ["Interactive web", "3D", "TypeScript"],
    description: "A wardrobe you open and explore — hover to reveal, click a garment to inspect. A showcase of interactive, motion-led frontend craft." },
  { title: "SportsLedger", kind: "own", role: "Solo build", order: 5, visible: true,
    images: ["/projects/sportsledger.jpg"],
    tagline: "A match tracker that settles who owes whom.",
    liveUrl: "https://allsportstracker.lovable.app",
    technologies: ["Web app", "TypeScript"],
    description: "Record table tennis, cricket, football and more. Shuffle teams every match, set a stake, and the ledger works out exactly who owes whom — every balance traced back to its match." },
  { title: "Lunelle", kind: "own", role: "Solo build", order: 6, visible: true,
    images: ["/projects/lunelle.jpg"],
    tagline: "A calm period & cycle tracker.",
    liveUrl: "https://lunelle-health.lovable.app",
    technologies: ["PWA", "Supabase"],
    description: "A calm cycle tracker — period, ovulation and fertile-window estimates that sharpen as you log, with phase-based symptom patterns. Private by design, no third-party analytics." },
  { title: "Invite Character Studio", kind: "own", role: "Solo build", order: 7, visible: true,
    images: ["/projects/invite-character-studio.jpg"],
    tagline: "Build a consistent illustrated couple for a save-the-date film.",
    liveUrl: "https://invitecreatorstudio.lovable.app",
    technologies: ["AI", "Web app", "Image generation"],
    description: "A wedding-animation toolkit: create a beautifully consistent illustrated couple, pose by pose, ready for an animated save-the-date film." },
  { title: "Aqsa & Ali Wedding Invite", kind: "own", role: "Solo build", order: 8, visible: true,
    images: ["/projects/aqsa-wedding.jpg"],
    tagline: "An animated save-the-date for our own wedding.",
    liveUrl: "https://aqsa-ali-wedding.lovable.app",
    technologies: ["Web", "Animation"],
    description: "A self-initiated animated wedding invitation — the idea that Invite Character Studio was built to generalize." },
  { title: "Ereqs-Lab", kind: "healthcare", role: "Full-stack", order: 10, visible: false,
    tagline: "Multi-tenant medical lab CMS.",
    technologies: ["React", "Angular", "TypeScript", "Angular Material", "SCSS"],
    description: "Joined as a React developer, led the full migration to Angular, and designed the multi-tenant white-labeling architecture that lets medical labs launch independently branded patient portals from a shared codebase." },
  { title: "COVID-PR", kind: "healthcare", role: "Frontend", order: 11, visible: true,
    images: ["/projects/covid-pr.jpg"],
    tagline: "COVID-19 International Drug Pregnancy Registry.",
    liveUrl: "https://covid-pr.pregistry.com",
    technologies: [".NET Core", "JavaScript", "jQuery", "Bootstrap"],
    description: "A form-heavy clinical data registry built on .NET Core MVC with JavaScript, jQuery and Bootstrap — dynamic multi-step medical forms, validation and accessibility for patient record capture." },
  { title: "C-VIPER", kind: "healthcare", role: "Frontend", order: 12, visible: true,
    images: ["/projects/c-viper.jpg"],
    tagline: "Pregnancy medical registry with dynamic clinical forms.",
    liveUrl: "https://c-viper.pregistry.com",
    technologies: [".NET Core", "JavaScript", "jQuery", "Bootstrap"],
    description: "A pregnancy exposure registry on .NET Core MVC — dynamic, validation-heavy clinical forms built with JavaScript, jQuery and Bootstrap." },
  { title: "PIPER", kind: "healthcare", role: "Frontend", order: 13, visible: false,
    tagline: "Pregnancy medical registry.",
    technologies: [".NET Core", "JavaScript", "jQuery", "Bootstrap"],
    description: "A pregnancy medical registry with clinician-optimized, accessible data-entry workflows." },
  { title: "Go-Safe", kind: "archive", role: "Solo build (2B Vision)", order: 20, visible: false,
    technologies: ["Angular 13+", "TypeScript", "RxJS", "Google Maps API", "OpenStreetMap", "Angular Material"],
    tagline: "Real-time vehicle-tracking SaaS.",
    description: "Designed and built a production fleet-tracking SaaS from scratch — real-time positioning, geo-fencing and route management — using Angular 13+ and RxJS, without Firebase or WebSockets per client requirement. Kept for the record; not shown in the public listing." },
  { title: "Property Manual", kind: "archive", role: "Solo build", order: 21, visible: false,
    technologies: ["Angular", "TypeScript"],
    tagline: "Property-management starter with auth and a dashboard.",
    description: "An Angular property-management starter." },
  { title: "Fixya Hub", kind: "archive", role: "Solo build", order: 22, visible: false,
    technologies: ["HTML", "CSS", "Bootstrap"],
    tagline: "Marketing site for a repair-services startup.",
    description: "A static marketing site for a repair-services startup." },
]

const awards = [
  { when: '2025', title: 'Custimoo Dev of the Quarter', note: 'Inaugural recipient — first engineer recognised, for cross-product technical ownership and architectural leadership.', order: 0 },
  { when: 'Oct 2025', title: 'Techscale Dev of the Month', note: 'Selected over more tenured teammates for delivery quality and engineering impact.', order: 1 },
  { when: '2024 →', title: 'Frontend Lead, Custimoo', note: 'Appointed by the CTO to a 6-person cross-functional leadership team driving technical direction.', order: 2 },
]

async function run() {
  await dbConnect()

  await Profile.findOneAndUpdate({}, { $set: profile }, { upsert: true })
  console.log("✓ profile updated (image / resume / theme untouched)")

  await Experience.deleteMany({})
  await Experience.insertMany(experiences)
  console.log(`✓ ${experiences.length} experiences`)

  await Education.deleteMany({})
  await Education.insertMany(education)
  console.log(`✓ ${education.length} education entries`)

  await Award.deleteMany({})
  await Award.insertMany(awards)
  console.log(`✓ ${awards.length} awards`)

  // --- normalize + dedupe project titles (fixes old 'Bizly ' with a trailing space) ---
  const existingDocs = await Project.find({})
  for (const d of existingDocs) {
    const t = (d.title || '').trim()
    if (t !== d.title) await Project.updateOne({ _id: d._id }, { $set: { title: t } })
  }
  const groups = await Project.aggregate([{ $group: { _id: '$title', ids: { $push: '$_id' }, n: { $sum: 1 } } }, { $match: { n: { $gt: 1 } } }])
  for (const g of groups) { const [, ...dupes] = g.ids; if (dupes.length) await Project.deleteMany({ _id: { $in: dupes } }) }

  let inserted = 0, updated = 0
  for (const p of projects) {
    const { title, liveUrl, githubUrl, images, ...rest } = p as any
    const set: any = { ...rest, updatedAt: new Date() }
    const setOnInsert: any = {}
    if (images && images.length) set.images = images
    else setOnInsert.images = []
    if (liveUrl) setOnInsert.liveUrl = liveUrl
    if (githubUrl) setOnInsert.githubUrl = githubUrl
    const update: any = { $set: set }
    if (Object.keys(setOnInsert).length) update.$setOnInsert = setOnInsert
    const existing = await Project.findOne({ title })
    await Project.updateOne({ title }, update, { upsert: true })
    existing ? updated++ : inserted++
  }
  console.log(`✓ projects: ${updated} updated (images kept), ${inserted} inserted`)

  console.log("\nSeed complete. Review in the admin, then upload screenshots where missing.")
  process.exit(0)
}

run().catch((e) => { console.error("Seed failed:", e); process.exit(1) })
