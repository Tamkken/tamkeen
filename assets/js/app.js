const STAGES = [
  {
    value: "primary",
    title: "المستوى المبتدئ",
    subtitle: "ابدأ من الصفر وتعلّم أساسيات أي مهارة، من التصوير والمونتاج والتصميم إلى البرمجة والتواصل.",
    number: "01",
  },
  {
    value: "preparatory",
    title: "المستوى المتوسط",
    subtitle: "طوّر مستواك بمشاريع وتطبيقات عملية في صناعة الفيديو، التصميم، البرمجة، ومهارات العمل.",
    number: "02",
  },
  {
    value: "secondary",
    title: "المستوى المتقدم",
    subtitle: "أتقن الأدوات الاحترافية، إدارة المشاريع الإبداعية، والجاهزية التامة لسوق العمل.",
    number: "03",
  },
];

const COURSE_CATEGORIES = [
  {
    key: "editing",
    title: "المونتاج وصناعة الفيديو",
    subtitle: "تعديل الفيديو، المؤثرات البصرية، تلوين المشاهد، وإنتاج المحتوى المرئي باحترافية.",
    keywords: ["مونتاج", "فيديو", "مؤثرات", "تلوين", "premiere", "after effects", "davinci", "capcut", "edit", "video"],
    icon: `
      <svg viewBox="0 0 64 64" width="46" height="46" fill="none" aria-hidden="true">
        <rect x="10" y="16" width="44" height="32" rx="7" fill="#EFF6FF" stroke="#132A4A" stroke-width="2.5" />
        <path d="M10 24H54M20 16V24M32 16V24M44 16V24" stroke="#132A4A" stroke-width="2.5" stroke-linecap="round" />
        <path d="M28 31L39 37L28 43V31Z" fill="#F5821F" />
      </svg>
    `,
  },
  {
    key: "photography",
    title: "التصوير والإخراج",
    subtitle: "أساسيات الكاميرا، توزيع الإضاءة، وتكوين الكادر للتصوير الفوتوغرافي والسينمائي.",
    keywords: ["تصوير", "كاميرا", "إضاءة", "اضاءة", "فوتوغرافي", "إخراج", "اخراج", "photo", "camera", "lighting"],
    icon: `
      <svg viewBox="0 0 64 64" width="46" height="46" fill="none" aria-hidden="true">
        <path d="M12 23C12 19.686 14.686 17 18 17H23L26 12H38L41 17H46C49.314 17 52 19.686 52 23V45C52 48.314 49.314 51 46 51H18C14.686 51 12 48.314 12 45V23Z" fill="#EFF6FF" stroke="#132A4A" stroke-width="2.5" />
        <circle cx="32" cy="34" r="10" fill="#FFF4EB" stroke="#F5821F" stroke-width="2.5" />
        <circle cx="32" cy="34" r="4" fill="#132A4A" />
      </svg>
    `,
  },
  {
    key: "design",
    title: "التصميم الجرافيكي و UI/UX",
    subtitle: "تصميم الشعارات والهويات البصرية، منشورات السوشيال ميديا، وتجربة المستخدم.",
    keywords: ["تصميم", "جرافيك", "هوية", "شعار", "photoshop", "illustrator", "figma", "ui", "ux", "design", "graphic"],
    icon: `
      <svg viewBox="0 0 64 64" width="46" height="46" fill="none" aria-hidden="true">
        <path d="M16 48L24 46L48 22L42 16L18 40L16 48Z" fill="#FFF4EB" stroke="#132A4A" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M37 21L43 27" stroke="#F5821F" stroke-width="2.5" stroke-linecap="round" />
        <circle cx="20" cy="20" r="7" fill="#EFF6FF" stroke="#132A4A" stroke-width="2.5" />
        <circle cx="44" cy="44" r="7" fill="#F5821F" />
      </svg>
    `,
  },
  {
    key: "programming",
    title: "البرمجة وتطوير التطبيقات",
    subtitle: "بناء المواقع والتطبيقات والأنظمة البرمجية من الأساسيات حتى النشر.",
    keywords: ["برمج", "ويب", "تطبيقات", "html", "css", "javascript", "js", "python", "react", "node", "flutter", "code", "dev"],
    icon: `
      <svg viewBox="0 0 64 64" width="46" height="46" fill="none" aria-hidden="true">
        <rect x="10" y="14" width="44" height="36" rx="8" fill="#EFF6FF" stroke="#132A4A" stroke-width="2.5" />
        <path d="M24 27L17 32L24 37M40 27L47 32L40 37" stroke="#132A4A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M34 24L30 40" stroke="#F5821F" stroke-width="2.5" stroke-linecap="round" />
      </svg>
    `,
  },
  {
    key: "communication",
    title: "مهارات التواصل مع الآخرين",
    subtitle: "فن الإلقاء، التواصل الفعّال، الإقناع، الذكاء الاجتماعي، وإدارة فرق العمل.",
    keywords: ["تواصل", "إلقاء", "القاء", "خطابة", "إقناع", "اقناع", "قيادة", "اجتماع", "تفاوض", "بشري", "communication", "soft skills"],
    icon: `
      <svg viewBox="0 0 64 64" width="46" height="46" fill="none" aria-hidden="true">
        <path d="M12 18C12 14.686 14.686 12 18 12H38C41.314 12 44 14.686 44 18V30C44 33.314 41.314 36 38 36H25L16 43V36H18C14.686 36 12 33.314 12 30V18Z" fill="#EFF6FF" stroke="#132A4A" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M28 28H46C49.314 28 52 30.686 52 34V44C52 47.314 49.314 50 46 50H44V55L37 50H28C24.686 50 22 47.314 22 44V36" fill="#FFF4EB" stroke="#F5821F" stroke-width="2.5" stroke-linejoin="round" />
      </svg>
    `,
  },
  {
    key: "marketing",
    title: "التسويق وصناعة المحتوى",
    subtitle: "كتابة المحتوى، إدارة المنصات، التسويق الرقمي، وبناء الحضور المهني.",
    keywords: ["تسويق", "محتوى", "كتابة", "إعلان", "اعلان", "سوشيال", "مبيعات", "marketing", "content", "seo"],
    icon: `
      <svg viewBox="0 0 64 64" width="46" height="46" fill="none" aria-hidden="true">
        <path d="M14 46V32M26 46V24M38 46V28M50 46V16" stroke="#132A4A" stroke-width="3.5" stroke-linecap="round" />
        <path d="M14 26L26 18L38 22L50 12" stroke="#F5821F" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="50" cy="12" r="3.5" fill="#F5821F" />
      </svg>
    `,
  },
];
