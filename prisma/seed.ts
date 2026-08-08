import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function hash(pw: string) {
  return bcrypt.hash(pw, 10);
}

async function main() {
  console.log("Seeding AsceLearn database...");

  // --- Platform settings (singleton row) ---
  await prisma.platformSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" }, // uses schema defaults: $50 max price, 30% commission, etc.
  });

  // --- Category taxonomy (standalone for now, not yet linked to Course — see schema note) ---
  const categoryNames = [
    "Data Science", "Business & Entrepreneurship", "Design", "Technology",
    "Health", "Agriculture", "Language", "Skilled Trades",
  ];
  for (const name of categoryNames) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    await prisma.category.upsert({ where: { name }, update: {}, create: { name, slug } });
  }

  // --- Admin account ---
  const admin = await prisma.user.upsert({
    where: { email: "admin@ascelearn.africa" },
    update: {},
    create: {
      name: "AsceLearn Admin",
      email: "admin@ascelearn.africa",
      passwordHash: await hash("admin123"),
      role: "ADMIN",
    },
  });

  // --- Seed verified instructors (each with an approved course) ---
  const instructorsData = [
    {
      email: "amara@ascelearn.africa", name: "Dr. Amara Okonkwo", country: "Nigeria",
      expertise: "Data Science, Machine Learning", bio: "PhD in Computer Science; 10 years applying ML to fintech and agriculture data across West Africa.",
      course: {
        title: "Applied Machine Learning for African Markets", category: "Data Science", level: "INTERMEDIATE" as const, price: 39,
        description: "Build a working intuition for supervised and unsupervised learning, then apply it to real problems in agriculture, fintech, and healthcare data drawn from across the continent.",
        outcomes: ["Frame a local business problem as a machine learning task", "Train and validate models in Python", "Diagnose overfitting and bias-variance tradeoffs", "Present model results to non-technical stakeholders"],
        sections: [
          { title: "Week 1 — Foundations of Statistical Learning", lessons: ["Why models generalize", "Train/test splits and leakage", "Lab: your first regression model"] },
          { title: "Week 2 — Classification Models", lessons: ["Logistic regression from scratch", "Decision trees and entropy", "Lab: predicting mobile-money churn"] },
        ],
        rating: 4.8, reviewCount: 3480, studentCount: 41000, spine: 0,
      },
    },
    {
      email: "kwame@ascelearn.africa", name: "Kwame Mensah", country: "Ghana",
      expertise: "Entrepreneurship, Startups", bio: "Founder of two Accra-based startups; mentor at Ghana's national startup incubator.",
      course: {
        title: "Building Startups in Emerging Markets", category: "Business & Entrepreneurship", level: "BEGINNER" as const, price: 29,
        description: "Frameworks for founders building in markets with unique infrastructure, currency, and distribution constraints — from idea validation to first hires.",
        outcomes: ["Validate a business idea with limited resources", "Design a lean go-to-market plan", "Structure early hires and equity", "Pitch to local and diaspora investors"],
        sections: [
          { title: "Week 1 — Validating the Idea", lessons: ["Talking to your first 50 customers", "Pricing for local purchasing power"] },
          { title: "Week 2 — Going to Market", lessons: ["Distribution without big ad budgets", "Building trust in cash-based markets"] },
        ],
        rating: 4.7, reviewCount: 2210, studentCount: 28000, spine: 1,
      },
    },
    {
      email: "thandiwe@ascelearn.africa", name: "Thandiwe Nkosi", country: "South Africa",
      expertise: "UX Design", bio: "Lead product designer at a Cape Town fintech; former design instructor at a UX bootcamp.",
      course: {
        title: "UX Design for Mobile-First Africa", category: "Design", level: "BEGINNER" as const, price: 35,
        description: "Design for the realities of mobile-first, data-conscious users — low bandwidth, shared devices, and diverse literacy levels — without sacrificing craft.",
        outcomes: ["Design for low-bandwidth, offline-first contexts", "Apply core usability heuristics", "Build an accessible component library", "Run a lightweight usability test in the field"],
        sections: [
          { title: "Week 1 — Designing for Constraints", lessons: ["Data-light interface patterns", "Designing for shared devices"] },
          { title: "Week 2 — Systems Thinking", lessons: ["Design tokens", "Component anatomy"] },
        ],
        rating: 4.9, reviewCount: 4120, studentCount: 52000, spine: 2,
      },
    },
    {
      email: "samuel@ascelearn.africa", name: "Samuel Kariuki", country: "Kenya",
      expertise: "Cloud Infrastructure, DevOps", bio: "Senior infrastructure engineer at a Nairobi-based cloud provider; AWS and GCP certified.",
      course: {
        title: "Cloud Infrastructure & DevOps", category: "Technology", level: "ADVANCED" as const, price: 45,
        description: "Deploy, scale, and operate containerized applications in production, with an emphasis on cost-efficient architecture for growing regional platforms.",
        outcomes: ["Design a multi-service Kubernetes cluster", "Configure autoscaling and rolling deploys", "Debug a production outage under time pressure", "Set up observability with open-source tooling"],
        sections: [{ title: "Week 1 — Core Concepts", lessons: ["Pods, nodes, and the control plane", "Lab: your first cluster"] }],
        rating: 4.6, reviewCount: 1870, studentCount: 19500, spine: 3,
      },
    },
    {
      email: "fatima@ascelearn.africa", name: "Dr. Fatima El-Sayed", country: "Egypt",
      expertise: "Public Health, Nutrition", bio: "MD, public health researcher focused on community nutrition programs in North Africa.",
      course: {
        title: "Community Health & Nutrition Science", category: "Health", level: "BEGINNER" as const, price: 19,
        description: "Practical nutrition science for community health workers — reading evidence critically and designing habit changes that work with local diets and budgets.",
        outcomes: ["Read a nutrition study critically", "Design a locally realistic nutrition plan", "Explain energy balance without dogma", "Spot common supplement marketing claims"],
        sections: [{ title: "Week 1 — The Evidence Landscape", lessons: ["How nutrition studies work", "Common pitfalls in headlines"] }],
        rating: 4.8, reviewCount: 2640, studentCount: 33000, spine: 4,
      },
    },
    {
      email: "grace@ascelearn.africa", name: "Grace Mwangi", country: "Tanzania",
      expertise: "Swahili Language Instruction", bio: "Language instructor with 12 years teaching Swahili to business professionals across East Africa.",
      course: {
        title: "Conversational Swahili for Business", category: "Language", level: "BEGINNER" as const, price: 15,
        description: "Build practical, confident Swahili for cross-border trade and workplace conversations across East Africa, through roleplay-based lessons.",
        outcomes: ["Hold a 10-minute unscripted conversation", "Navigate trade and hospitality scenarios", "Use past and future tense naturally", "Understand regional dialect variation"],
        sections: [{ title: "Unit 1 — First Conversations", lessons: ["Greetings and introductions", "Roleplay: at the market"] }],
        rating: 4.9, reviewCount: 5210, studentCount: 61000, spine: 5,
      },
    },
    {
      email: "ibrahim@ascelearn.africa", name: "Ibrahim Diallo", country: "Senegal",
      expertise: "Agribusiness", bio: "Agricultural economist advising cooperatives across the Sahel on value-chain development.",
      course: {
        title: "Modern Agribusiness & Value Chains", category: "Agriculture", level: "INTERMEDIATE" as const, price: 25,
        description: "Move from smallholder production to organized value chains — post-harvest handling, cooperative structuring, and reaching regional export markets.",
        outcomes: ["Reduce post-harvest loss in a target crop", "Structure a farmer cooperative", "Map a regional export value chain", "Access agricultural financing"],
        sections: [{ title: "Week 1 — From Farm to Market", lessons: ["Post-harvest handling basics", "Cooperative structures that work"] }],
        rating: 4.7, reviewCount: 1540, studentCount: 21000, spine: 0,
      },
    },
    {
      email: "chidinma@ascelearn.africa", name: "Chidinma Eze", country: "Nigeria",
      expertise: "Financial Modeling", bio: "Investment analyst turned educator; built financial models for startups raising across three currencies.",
      course: {
        title: "Financial Modeling for African Startups", category: "Business & Entrepreneurship", level: "INTERMEDIATE" as const, price: 35,
        description: "Build investor-ready financial models that account for currency volatility, informal-sector revenue, and multi-currency fundraising.",
        outcomes: ["Build a linked three-statement model", "Model multi-currency cash flow risk", "Sensitize assumptions and stress-test outputs", "Present findings in an investment memo"],
        sections: [{ title: "Week 1 — Modeling Foundations", lessons: ["Model architecture and best practice", "Building the income statement"] }],
        rating: 4.7, reviewCount: 1980, studentCount: 24000, spine: 1,
      },
    },
  ];

  for (const data of instructorsData) {
    const instructor = await prisma.user.upsert({
      where: { email: data.email },
      update: {},
      create: {
        name: data.name, email: data.email, passwordHash: await hash("instructor123"),
        role: "INSTRUCTOR", country: data.country, expertise: data.expertise, bio: data.bio,
        verificationStatus: "VERIFIED",
      },
    });

    const existingCourse = await prisma.course.findFirst({ where: { title: data.course.title } });
    if (!existingCourse) {
      await prisma.course.create({
        data: {
          title: data.course.title, category: data.course.category, level: data.course.level,
          price: data.course.price, description: data.course.description, country: data.country,
          status: "APPROVED", instructorId: instructor.id,
          rating: data.course.rating, reviewCount: data.course.reviewCount, studentCount: data.course.studentCount,
          spine: data.course.spine,
          outcomes: { create: data.course.outcomes.map((text, order) => ({ text, order })) },
          sections: {
            create: data.course.sections.map((w, wi) => ({
              title: w.title, order: wi,
              lessons: { create: w.lessons.map((title, li) => ({ title, order: li })) },
            })),
          },
        },
      });
    }
  }

  // --- Add a real quiz + assignment to one course, so there's something to test end-to-end ---
  const mlCourse = await prisma.course.findFirst({ where: { title: "Applied Machine Learning for African Markets" } });
  const existingAssessmentSection = mlCourse
    ? await prisma.section.findFirst({ where: { courseId: mlCourse.id, title: "Assessments" } })
    : null;
  if (mlCourse && !existingAssessmentSection) {
    await prisma.section.create({
      data: {
        title: "Assessments",
        order: 99,
        courseId: mlCourse.id,
        lessons: {
          create: [
            {
              title: "Knowledge Check: Foundations",
              order: 0,
              type: "QUIZ",
              quiz: {
                create: {
                  passingScore: 70,
                  questions: {
                    create: [
                      {
                        type: "MULTIPLE_CHOICE", order: 0,
                        text: "What is the primary risk of training and testing a model on the exact same data?",
                        options: {
                          create: [
                            { text: "The model will overfit and appear more accurate than it really is", isCorrect: true, order: 0 },
                            { text: "The model will train faster", isCorrect: false, order: 1 },
                            { text: "There is no risk", isCorrect: false, order: 2 },
                          ],
                        },
                      },
                      {
                        type: "TRUE_FALSE", order: 1,
                        text: "A high accuracy on the training set always means the model will perform well on new data.",
                        options: { create: [{ text: "True", isCorrect: false, order: 0 }, { text: "False", isCorrect: true, order: 1 }] },
                      },
                    ],
                  },
                },
              },
            },
            {
              title: "Assignment: Build Your First Model",
              order: 1,
              type: "ASSIGNMENT",
              assignment: {
                create: {
                  instructions:
                    "Using a dataset of your choice (agriculture, fintech, or retail), train a simple regression or classification model. Submit either a short write-up describing your approach and results, or a link/file with your notebook.",
                  allowedFileTypes: ["pdf", "zip", "ipynb"],
                  maxFileSizeMb: 20,
                },
              },
            },
          ],
        },
      },
    });
  }

  // --- One pending instructor + one pending course, so the admin queue isn't empty on first run ---
  const pendingInstructor = await prisma.user.upsert({
    where: { email: "ngozi@example.com" },
    update: {},
    create: {
      name: "Ngozi Adeyemi", email: "ngozi@example.com", passwordHash: await hash("demo1234"),
      role: "INSTRUCTOR", country: "Nigeria", expertise: "Frontend Development, JavaScript",
      bio: "8 years building web products for fintech startups in Lagos; previously led frontend at a Y Combinator-backed company.",
      verificationStatus: "PENDING",
    },
  });

  const existingPendingCourse = await prisma.course.findFirst({ where: { title: "Modern React for Production Apps" } });
  if (!existingPendingCourse) {
    await prisma.course.create({
      data: {
        title: "Modern React for Production Apps", category: "Technology", level: "INTERMEDIATE",
        price: 29, description: "A practical, production-focused React course covering component architecture, state management, and performance.",
        country: "Nigeria", status: "PENDING", instructorId: pendingInstructor.id, spine: 3,
        outcomes: { create: ["Structure a scalable component tree", "Manage state without over-engineering", "Profile and fix performance issues", "Ship with confidence using tests"].map((text, order) => ({ text, order })) },
        sections: { create: [{ title: "Week 1 — Foundations", order: 0, lessons: { create: [{ title: "Component architecture", order: 0 }, { title: "Lifting state well", order: 1 }] } }] },
      },
    });
  }

  // --- One demo student account ---
  await prisma.user.upsert({
    where: { email: "student@example.com" },
    update: {},
    create: {
      name: "Demo Student", email: "student@example.com", passwordHash: await hash("student123"), role: "STUDENT",
    },
  });

  console.log("Seed complete.");
  console.log("  Admin login:      admin@ascelearn.africa / admin123");
  console.log("  Instructor login: amara@ascelearn.africa / instructor123 (any seeded instructor email works)");
  console.log("  Pending instructor: ngozi@example.com / demo1234");
  console.log("  Student login:    student@example.com / student123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
