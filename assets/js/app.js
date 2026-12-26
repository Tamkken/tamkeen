import { api, ApiError } from "./api.js";
import {
  escapeHtml as e,
  money,
  date,
  initials,
  statusLabel,
  statusBadge,
  qs,
  getPathAndQuery,
  routePath,
  assetPath,
  logoImg,
  heroIllustrationImg,
  booksStackImg,
  courseCoverImage,
  teacherPhotoUrl,
  courseCard,
  teacherCard,
  emptyState,
  pagination,
} from "./helpers.js";

// أيقونات SVG موحّدة (خط واحد) لكل المنصة.
const ICONS = {
  menu: "M4 6h16M4 12h16M4 18h16",
  search: "M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M20 20l-4-4",
  sparkle: "M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z",
  home: "M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6",
  courses: "M4 5h16v12H4zM10 8l5 3-5 3zM8 21h8",
  wallet: "M3 7h18v13H3zM3 7l13-4v4M16 14h2",
  check: "M5 12l5 5 9-10",
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
  user: "M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8M4 21c0-4 4-6 8-6s8 2 8 6",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  settings: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4",
  logout: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
  teacher: "M3 4h18v12H3zM8 20l4-4 4 4M7 8h6M7 12h10",
  clock: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7v5l3 2",
  info: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 11v6M12 7.5v.5",
  edit: "M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3",
  lock: "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3",
  play: "M8 5l11 7-11 7z",
  money: "M3 6h18v12H3zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6",
};

function svgIcon(name) {
  return `<svg class="ui-icon ui-icon-${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS[name] || ""}"/></svg>`;
}

const root = document.getElementById("app");
const toastRoot = document.getElementById("toast-root");

// المسار الأساسي للموقع على GitHub Pages.
const APP_BASE_PATH = "/tamkeen/";

function appRoute(path = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${APP_BASE_PATH}#${normalizedPath}`;
}

// إزالة بادئة المشروع من مسار الصفحة عند الحاجة.
function normalizeAppPath(pathname = window.location.pathname) {
  const basePath = APP_BASE_PATH.replace(/\/+$/, "");

  let normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;

  if (normalizedPath === basePath || normalizedPath === `${basePath}/`) {
    return "/";
  }

  if (normalizedPath.startsWith(`${basePath}/`)) {
    normalizedPath = normalizedPath.slice(basePath.length);
  }

  return normalizedPath || "/";
}

const state = {
  user: null,
  booted: false,
  classCache: [],
  lessonPlayback: null,
  busy: false,
  paymentReturnMerchantOrderId: null,
  paymentReturnTarget: null,
};

let examCountdownInterval = null;

const STAGES = [
  {
    value: "primary",
    title: "المستوى المبتدئ",
    subtitle: "ابدأ من الصفر وتعلّم أساسيات المجال الذي تختاره.",
    number: "01",
  },
  {
    value: "preparatory",
    title: "المستوى المتوسط",
    subtitle: "طبّق على مشاريع حقيقية وتمرّن على أدوات مجالك.",
    number: "02",
  },
  {
    value: "secondary",
    title: "المستوى المتقدم",
    subtitle: "أتقن مهارات الاحتراف وجهّز أعمالك لسوق العمل.",
    number: "03",
  },
];

// المجالات وفروعها. الكلمات المفتاحية تربط الكورسات الموجودة بالمجال والفرع.
const TRACKS = [
  {
    slug: "programming",
    title: "البرمجة",
    subtitle: "ابنِ مواقع وتطبيقات حقيقية من الصفر.",
    image: "photo-1498050108023-c5249f4df085",
    keywords: ["برمج", "programming", "coding"],
    branches: [
      { slug: "frontend", title: "تطوير الواجهات الأمامية", image: "photo-1619410283995-43d9134e7656", keywords: ["الواجهات الامامية", "فرونت", "front", "frontend", "html", "css", "react", "javascript"] },
      { slug: "backend", title: "تطوير الخلفية", image: "photo-1515879218367-8466d910aaa4", keywords: ["الخلفية", "باك اند", "backend", "back-end", "node", "php", "django", "قواعد البيانات"] },
      { slug: "mobile", title: "تطبيقات الموبايل", image: "photo-1605379399642-870262d3d051", keywords: ["موبايل", "الهاتف", "flutter", "android", "ios"] },
      { slug: "python", title: "بايثون والذكاء الاصطناعي", image: "photo-1461749280684-dccba630e2f6", keywords: ["بايثون", "python", "ذكاء الاصطناعي", "ai", "تحليل البيانات"] },
    ],
  },
  {
    slug: "design",
    title: "التصميم",
    subtitle: "صمّم هويات وواجهات وأعمال بصرية تلفت النظر.",
    image: "photo-1626785774573-4b799315345d",
    keywords: ["تصميم", "design"],
    branches: [
      { slug: "graphic", title: "الجرافيك ديزاين", image: "photo-1509343256512-d77a5cb3791b", keywords: ["جرافيك", "graphic", "photoshop", "فوتوشوب", "illustrator"] },
      { slug: "ui-ux", title: "تصميم واجهات وتجربة المستخدم", image: "photo-1558655146-d09347e92766", keywords: ["تجربة المستخدم", "تصميم واجهات", "ui", "ux", "figma", "فيجما"] },
      { slug: "branding", title: "الهوية البصرية", image: "photo-1561070791-2526d30994b5", keywords: ["هوية", "branding", "لوجو", "شعار"] },
      { slug: "illustration", title: "الرسم الرقمي", image: "photo-1787580116825-2e83592457ad", keywords: ["الرسم", "illustration", "procreate"] },
    ],
  },
  {
    slug: "montage",
    title: "المونتاج",
    subtitle: "حوّل اللقطات لفيديوهات احترافية.",
    image: "photo-1780642213026-cf15a7676c6b",
    keywords: ["مونتاج", "montage", "video editing"],
    branches: [
      { slug: "video", title: "مونتاج الفيديو", image: "photo-1574717024653-61fd2cf4d44d", keywords: ["مونتاج الفيديو", "premiere", "بريمير", "davinci", "دافنشي"] },
      { slug: "motion", title: "الموشن جرافيك", image: "photo-1780642203579-e95141277cf4", keywords: ["موشن", "motion", "after effects", "افتر"] },
      { slug: "color", title: "تصحيح الألوان", image: "photo-1614963326505-843868e1d83a", keywords: ["الالوان", "color grading"] },
      { slug: "reels", title: "فيديوهات الريلز القصيرة", image: "photo-1777019075773-a231fa4e4534", keywords: ["ريلز", "reels", "shorts", "capcut", "كاب كت"] },
    ],
  },
  {
    slug: "marketing",
    title: "التسويق",
    subtitle: "وصّل منتجك للجمهور الصح وحقق نتائج.",
    image: "photo-1557838923-2985c318be48",
    keywords: ["تسويق", "marketing"],
    branches: [
      { slug: "social", title: "التسويق عبر السوشيال ميديا", image: "photo-1623251609314-97cc1f84e3ed", keywords: ["سوشيال", "التواصل الاجتماعي", "social"] },
      { slug: "ads", title: "الإعلانات الممولة", image: "photo-1623251606108-512c7c4a3507", keywords: ["اعلانات", "ممولة", "ads", "media buying"] },
      { slug: "content", title: "صناعة المحتوى", image: "photo-1485846234645-a62644f84728", keywords: ["المحتوى", "content", "copywriting"] },
      { slug: "seo", title: "تحسين محركات البحث SEO", image: "photo-1571677246347-5040036b95cc", keywords: ["محركات البحث", "seo"] },
    ],
  },
];

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

// الكلمات الإنجليزية تُطابق ككلمة كاملة (حتى لا تطابق "ui" كلمة "build").
function matchesKeywords(text, keywords) {
  const haystack = normalizeText(text);
  return keywords.some((keyword) => {
    const needle = normalizeText(keyword);
    return /^[a-z]/.test(needle)
      ? new RegExp(`(^|[^a-z])${needle}($|[^a-z])`).test(haystack)
      : haystack.includes(needle);
  });
}

// الأولوية لاسم المسار، ثم التخصص، ثم عنوان الكورس.
function courseTrack(course) {
  for (const text of [course.class?.name, course.subject?.name, course.title]) {
    const track = TRACKS.find((item) =>
      matchesKeywords(text, [
        ...item.keywords,
        ...item.branches.flatMap((branch) => branch.keywords),
      ]),
    );
    if (track) return track;
  }
  return null;
}

function trackImageUrl(id, width = 600) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&h=${Math.round(width * 0.62)}&q=75`;
}

function imageCard({ href, image, title, text = "", active = false }) {
  return `
    <a class="card" href="${href}" style="display:block;padding:0;overflow:hidden;text-decoration:none;${active ? "outline:3px solid var(--navy);" : ""}">
      <img src="${trackImageUrl(image)}" alt="${e(title)}" loading="lazy" style="display:block;width:100%;aspect-ratio:16/10;object-fit:cover;background:#e8edf5" />
      <span style="display:block;padding:16px">
        <strong style="display:block;color:var(--navy);font-size:17px">${e(title)}</strong>
        ${text ? `<span class="muted small-text" style="display:block;margin-top:6px">${e(text)}</span>` : ""}
      </span>
    </a>`;
}

const CARD_GRID_STYLE =
  "display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(230px,1fr))";

function trackCards() {
  return TRACKS.map((track) =>
    imageCard({
      href: `#/track/${track.slug}`,
      image: track.image,
      title: track.title,
      text: track.subtitle,
    }),
  ).join("");
}

function toast(message, type = "success") {
  const item = document.createElement("div");
  item.className = `toast ${type === "error" ? "error" : ""}`;
  item.textContent = message;

  toastRoot.appendChild(item);

  window.setTimeout(() => item.remove(), 4200);
}

function consumePaymentReturnNotice() {
  const raw_notice = sessionStorage.getItem("eduai_payment_return_notice");

  if (!raw_notice) return;

  sessionStorage.removeItem("eduai_payment_return_notice");

  let notice;

  try {
    notice = JSON.parse(raw_notice);
  } catch {
    return;
  }

  const messages = {
    succeeded:
      "تم تأكيد الدفع وتفعيل اشتراكك. تقدر تلاقي الكورس في صفحة كورساتي.",
    failed: "لم تكتمل عملية الدفع، ولم يتم تفعيل الاشتراك.",
    expired: "انتهت صلاحية محاولة الدفع، ولم يتم تفعيل الاشتراك.",
    refunded: "تم استرداد هذه العملية وإيقاف الاشتراك المرتبط بها.",
    pending:
      "الدفع ما زال قيد التأكيد. الاشتراك لن يتفعل إلا بعد تأكيد Webhook.",
  };

  const message = messages[notice.status];

  if (message) {
    toast(
      message,
      ["failed", "expired", "refunded"].includes(notice.status)
        ? "error"
        : "success",
    );
  }
}

function redirectAfterPaymentReturn(payment) {
  if (state.paymentReturnTarget !== "/") return false;

  const notice = {
    status: ["succeeded", "failed", "expired", "refunded", "pending"].includes(
      payment.status,
    )
      ? payment.status
      : "pending",
  };

  sessionStorage.setItem("eduai_payment_return_notice", JSON.stringify(notice));
  state.paymentReturnTarget = null;
  window.location.replace(appRoute("/"));
  return true;
}

function go(path) {
  window.location.hash = path.startsWith("#") ? path.slice(1) : path;
}

function stageTitle(stage) {
  return (
    STAGES.find((item) => item.value === stage)?.title || statusLabel(stage)
  );
}

function roleName(role) {
  return (
    {
      student: "متدرب",
      teacher: "مدرب",
      admin: "مدير المنصة",
    }[role] || "مستخدم"
  );
}

function roleHome(role) {
  return role === "admin"
    ? "/admin"
    : role === "teacher"
      ? "/teacher"
      : "/student";
}

function breadcrumb(items = []) {
  return `
      <div class="container breadcrumb">
        ${items
          .map(
            (item, index) => `
          ${index ? `<span class="sep">←</span>` : ""}
          ${
            item.href
              ? `<a href="#${e(item.href)}">${e(item.label)}</a>`
              : `<strong>${e(item.label)}</strong>`
          }
        `,
          )
          .join("")}
      </div>`;
}

function header() {
  const user = state.user;
  const { path } = getPathAndQuery();

  const isActive = (target) =>
    path === target ||
    (!["/", "/teacher", "/admin"].includes(target) && path.startsWith(target))
      ? "active"
      : "";

  const roleLinks =
    user?.role === "student"
      ? `
          <a class="${isActive("/")}" href="#/">الرئيسية</a>
          <a class="${isActive("/catalog")}" href="#/catalog">الكورسات</a>
          <a class="${isActive("/teachers")}" href="#/teachers">المدربون</a>
          <a class="${isActive("/student")}" href="#/student">لوحتي</a>
          <a class="${isActive("/student/courses")}" href="#/student/courses">كورساتي</a>
        `
      : user?.role === "teacher"
        ? `
              <a class="${isActive("/")}" href="#/">الرئيسية</a>
              <a class="${isActive("/catalog")}" href="#/catalog">تصفح الكورسات</a>
              <a class="${isActive("/teacher")}" href="#/teacher">لوحة المدرب</a>
              <a class="${isActive("/teacher/courses")}" href="#/teacher/courses">كورساتي</a>
              <a class="${isActive("/teacher/exams")}" href="#/teacher/exams">الاختبارات</a>
            `
        : user?.role === "admin"
          ? `
                  <a class="${isActive("/admin")}" href="#/admin">لوحة الإدارة</a>
                  <a class="${isActive("/admin/users")}" href="#/admin/users">المستخدمون</a>
                  <a class="${isActive("/admin/catalog")}" href="#/admin/catalog">المسارات</a>
                  <a class="${isActive("/admin/courses")}" href="#/admin/courses">الكورسات</a>
                  <a class="${isActive("/admin/exams")}" href="#/admin/exams">الاختبارات</a>
                `
          : `
                  <a class="${isActive("/")}" href="#/">الرئيسية</a>
                  <a class="${isActive("/catalog")}" href="#/catalog">الكورسات</a>
                  <a class="${isActive("/teachers")}" href="#/teachers">المدربون</a>
                  <a class="${isActive("/about")}" href="#/about">عن المنصة</a>
                  <a class="${isActive("/contact")}" href="#/contact">تواصل معنا</a>
                `;

  return `
      <header class="site-header">
        <div class="header-inner">
          <button
            class="menu-toggle"
            type="button"
            data-action="toggle-menu"
            aria-label="فتح القائمة"
          >${svgIcon("menu")}</button>

          <a class="brand" href="#/" aria-label="تمكين الرئيسية">
            ${logoImg("brand-logo-img")}
            <span class="brand-name">
              <strong>تمكين</strong>
              <small>منصة تمكين للكورسات والمهارات</small>
            </span>
          </a>

          <nav class="main-nav" id="main-nav">
            ${roleLinks}
          </nav>

          <form class="header-search" data-form="global-search">
            <input
              type="search"
              name="q"
              placeholder="ابحث عن كورس (برمجة، تصميم، مونتاج، تسويق)..."
              aria-label="بحث"
            />
            <button type="submit" aria-label="بحث">${svgIcon("search")}</button>
          </form>

          <div class="header-actions">
            ${
              user
                ? `
              <a class="header-user" href="#/profile">
                <span class="avatar">${e(initials(user.name))}</span>
                <span>
                  <strong>${e(user.name)}</strong>
                  <small>${e(roleName(user.role))}</small>
                </span>
              </a>

              <button
                class="btn btn-soft btn-sm"
                type="button"
                data-action="logout"
              >خروج</button>
            `
                : `
              <a class="btn btn-soft btn-sm" href="#/login">
                تسجيل الدخول
              </a>

              <a class="btn btn-primary btn-sm" href="#/register">
                ابدأ رحلتك الآن
              </a>
            `
            }
          </div>
        </div>
      </header>`;
}

function footer() {
  return `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-top">
            <div class="footer-brand">
              <a class="brand" href="#/">
                ${logoImg("brand-logo-img")}
                <span class="brand-name">
                  <strong>تمكين</strong>
                  <small>منصة تمكين للكورسات والمهارات</small>
                </span>
              </a>

              <p>
                منصة كورسات عملية تساعدك تختار المدرب المناسب وتبني مهاراتك في
                البرمجة، التصميم، المونتاج، والتسويق بخطوات واضحة.
              </p>
            </div>

            <div class="footer-links">
              <div>
                <strong>استكشف</strong>
                <a href="#/tracks">المجالات التدريبية</a>
                <a href="#/catalog">الكورسات</a>
                <a href="#/teachers">المدربون</a>
              </div>

              <div>
                <strong>المنصة</strong>
                <a href="#/about">عن تمكين</a>
                <a href="#/contact">تواصل معنا</a>
                <a href="#/register?role=teacher">انضم كمدرب</a>
              </div>

              <div>
                <strong>حسابك</strong>
                <a href="#/login">تسجيل الدخول</a>
                <a href="#/register">إنشاء حساب جديد</a>
              </div>
            </div>
          </div>

          <div class="footer-bottom">
            <span>© ${new Date().getFullYear()} منصة تمكين — جميع الحقوق محفوظة</span>
            <span>صُنع للتطبيق العملي، وصُمّم للتميّز.</span>
          </div>
        </div>
      </footer>`;
}

function shell(content, options = {}) {
  root.innerHTML = `
      ${options.header !== false ? header() : ""}
      <main>${content}</main>
      ${options.footer === false ? "" : footer()}
    `;
}

function loadingPage(message = "جاري تحميل البيانات...") {
  shell(`
      <section class="section">
        <div class="container">
          <div class="panel" style="text-align:center;padding:64px 20px">
            ${logoImg("brand-logo-img lg")}
            <p class="muted">${e(message)}</p>
          </div>
        </div>
      </section>
    `);
}

function errorPage(error, back = "#/") {
  const message =
    error instanceof ApiError
      ? error.message
      : "حصل خطأ أثناء تحميل الصفحة. حاول مرة أخرى.";

  shell(`
      <section class="section">
        <div class="container">
          ${emptyState(
            "لم نتمكن من تحميل الصفحة",
            message,
            `<a class="btn btn-primary mt-16" href="${back}">العودة</a>`,
          )}
        </div>
      </section>
    `);
}

function requireRole(role) {
  if (!state.user) {
    go(`/login?next=${encodeURIComponent(routePath())}`);
    return false;
  }

  if (role && state.user.role !== role) {
    toast("هذه الصفحة غير متاحة لهذا الحساب", "error");
    go(roleHome(state.user.role));
    return false;
  }

  return true;
}

function sidebar(active, items) {
  return `
      <aside class="sidebar">
        <div class="sidebar-user">
          <span class="avatar">${e(initials(state.user?.name))}</span>
          <span>
            <strong>${e(state.user?.name || "")}</strong>
            <small>${e(roleName(state.user?.role))}</small>
          </span>
        </div>

        <div class="sidebar-label">القائمة الرئيسية</div>

        ${items
          .map(
            (item) => `
          <a class="${active === item.path ? "active" : ""}" href="#${item.path}">
            <span>${svgIcon(item.icon)}</span>
            <span>${item.label}</span>
          </a>
        `,
          )
          .join("")}

        <div class="sidebar-label">الحساب</div>

        <a class="${active === "/profile" ? "active" : ""}" href="#/profile">
          <span>${svgIcon("settings")}</span>
          <span>إعدادات الحساب</span>
        </a>

        <button type="button" data-action="logout">
          <span>${svgIcon("logout")}</span>
          <span>تسجيل الخروج</span>
        </button>
      </aside>
    `;
}

function dashboard(title, description, active, content, items) {
  return `
      <div class="container dashboard-layout">
        ${sidebar(active, items)}

        <section class="dashboard-content">
          <div class="dashboard-title">
            <div>
              <h1>${e(title)}</h1>
              <p>${e(description || "")}</p>
            </div>
          </div>

          ${content}
        </section>
      </div>
    `;
}

const STUDENT_NAV = [
  { path: "/student", label: "نظرة عامة", icon: "home" },
  { path: "/student/courses", label: "كورساتي", icon: "courses" },
  { path: "/student/payments", label: "سجل المدفوعات", icon: "wallet" },
];

const TEACHER_NAV = [
  { path: "/teacher", label: "نظرة عامة", icon: "home" },
  { path: "/teacher/courses", label: "إدارة الكورسات", icon: "courses" },
  { path: "/teacher/exams", label: "إدارة الاختبارات", icon: "check" },
  { path: "/teacher/courses/new", label: "إنشاء كورس", icon: "plus" },
];

const ADMIN_NAV = [
  { path: "/admin", label: "نظرة عامة", icon: "home" },
  { path: "/admin/users", label: "إدارة المستخدمين", icon: "user" },
  { path: "/admin/catalog", label: "المسارات والتخصصات", icon: "grid" },
  { path: "/admin/courses", label: "إدارة الكورسات", icon: "courses" },
  { path: "/admin/exams", label: "إدارة الاختبارات", icon: "check" },
];

function extractUniqueTeachers(courses = []) {
  const map = new Map();

  courses.forEach((course) => {
    if (!course?.teacher?._id) return;

    const id = course.teacher._id;

    if (!map.has(id)) {
      map.set(id, {
        _id: id,
        name: course.teacher.name,
        subjectName: course.subject?.name || "مدرب معتمد",
        classId: course.class?._id || "",
        subjectId: course.subject?._id || "",
        coursesCount: 1,
      });
    } else {
      map.get(id).coursesCount += 1;
    }
  });

  return [...map.values()];
}

async function renderHome() {
  let classes = [];
  let coursesData = { courses: [] };

  try {
    [classes, coursesData] = await Promise.all([
      api("/api/classes/get_all_classes"),
      api("/api/courses/get_all_courses?page=1&limit=12"),
    ]);
  } catch (error) {
    console.warn("Home content could not be loaded", error);
  }

  state.classCache = classes || [];
  const courses = coursesData?.courses || [];

  const courseCards = courses
    .slice(0, 6)
    .map((course) => courseCard(course))
    .join("");

  const teachers = extractUniqueTeachers(courses).slice(0, 3);

  const teacherCards = teachers
    .map((teacher) =>
      teacherCard(teacher, {
        subjectName: teacher.subjectName,
        classId: teacher.classId,
        subjectId: teacher.subjectId,
      }),
    )
    .join("");

  shell(`
      <section class="hero-tamkeen">
        <div class="container hero-tamkeen-grid">
          <div>
            <span class="hero-eyebrow">${svgIcon("sparkle")} كورسات عملية ومشاريع حقيقية</span>

            <h1>
              طوّر مهاراتك في أي مجال<br />
              <span>من هنا</span>
            </h1>

            <p>
              تعلّم البرمجة، التصميم، المونتاج، والتسويق مع مدربين
              عمليين في مكان واحد منظم وسهل.
            </p>

            <div class="hero-actions">
              <a href="#/catalog" class="btn btn-primary">
                اكتشف الكورسات ←
              </a>

              <a href="#/tracks" class="text-link">
                تصفح المجالات
              </a>
            </div>
          </div>

          <div class="hero-illustration">
            ${heroIllustrationImg()}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-head center">
            <div class="eyebrow">ابدأ رحلة المهارات</div>
            <h2>المجالات التدريبية</h2>
            <p>اختر مجالك ثم الفرع المناسب ليك.</p>
          </div>

          <div style="${CARD_GRID_STYLE}">
            ${trackCards()}
          </div>
        </div>
      </section>

      <section class="section section-white">
        <div class="container">
          <div class="discovery-banner">
            <div class="discovery-banner-copy">
              <h2>اكتشف <span>كورساتنا</span></h2>
              <p>برمجة، تصميم، مونتاج، وتسويق</p>

              <form class="search-pill-box" data-form="global-search">
                <span class="search-icon">${svgIcon("search")}</span>
                <input
                  type="search"
                  name="q"
                  placeholder="ابحث عن كورس (برمجة، تصميم، مونتاج، تسويق)..."
                />
              </form>
            </div>

            <div>${booksStackImg()}</div>
          </div>

          ${
            courseCards
              ? `
                <div class="course-grid">${courseCards}</div>
                <div class="center-actions">
                  <a class="btn btn-primary" href="#/catalog">
                    عرض جميع الكورسات ←
                  </a>
                </div>
              `
              : emptyState(
                  "الكورسات هتظهر هنا قريبًا",
                  "لسه مفيش كورسات متاحة حاليًا.",
                  `<a class="btn btn-primary mt-16" href="#/tracks">تصفح المجالات</a>`,
                )
          }
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <h2>المدربون <span>المتميزون</span></h2>
              <p>مع نخبة من أفضل المدربين المعتمدين في مختلف المجالات</p>
            </div>

            <a class="text-link" href="#/teachers">
              عرض جميع المدربين ←
            </a>
          </div>

          ${
            teacherCards
              ? `<div class="teacher-grid">${teacherCards}</div>`
              : emptyState(
                  "المدربون المعتمدون",
                  "سيظهر المدربون هنا بمجرد نشر كورساتهم.",
                  `<a class="btn btn-soft mt-16" href="#/register?role=teacher">انضم كمدرب</a>`,
                )
          }
        </div>
      </section>
    `);

  consumePaymentReturnNotice();
}

async function renderCatalog(query) {
  loadingPage("بنجهز المسارات والكورسات...");

  try {
    const searchQuery = (query.get("q") || "").trim();
    const page = Math.max(1, Number(query.get("page") || 1));

    const [classes, coursesData] = await Promise.all([
      api("/api/classes/get_all_classes"),
      api(`/api/courses/get_all_courses?page=${page}&limit=12`),
    ]);

    state.classCache = classes || [];

    const trackChips = [
      `<a class="filter-chip active" href="#/catalog">كل المجالات</a>`,
      ...TRACKS.map(
        (track) =>
          `<a class="filter-chip" href="#/track/${track.slug}">${track.title}</a>`,
      ),
    ].join("");

    let courses = coursesData?.courses || [];

    if (searchQuery) {
      const qLower = searchQuery.toLowerCase();

      courses = courses.filter(
        (course) =>
          String(course.title || "")
            .toLowerCase()
            .includes(qLower) ||
          String(course.teacher?.name || "")
            .toLowerCase()
            .includes(qLower) ||
          String(course.subject?.name || "")
            .toLowerCase()
            .includes(qLower) ||
          String(course.class?.name || "")
            .toLowerCase()
            .includes(qLower),
      );
    }

    const courseCards = courses.map((course) => courseCard(course)).join("");

    const classCards = classes
      .map(
        (classItem) => `
          <article class="class-admin-card">
            <div class="class-admin-head">
              <div>
                <h3>${e(classItem.name)}</h3>
              </div>

              <a class="btn btn-navy btn-sm" href="#/browse?class_id=${e(classItem._id)}">
                عرض المدربين
              </a>
            </div>

            <div class="subject-chips">
              ${
                (classItem.subjects || [])
                  .map(
                    (subject) => `
                <a
                  class="subject-chip"
                  href="#/browse?class_id=${e(classItem._id)}&subject_id=${e(subject._id)}"
                >${e(subject.name)} ←</a>
              `,
                  )
                  .join("") ||
                `<span class="muted small-text">لا توجد تخصصات</span>`
              }
            </div>
          </article>
        `,
      )
      .join("");

    shell(`
          ${breadcrumb([
            { label: "الرئيسية", href: "/" },
            { label: "الكورسات" },
          ])}

          <section class="section-tight">
            <div class="container">
              <div class="discovery-banner">
                <div class="discovery-banner-copy">
                  <h1>تصفح <span>الكورسات</span> والمسارات</h1>
                  <p>
                    اختار مجالك أو ابحث مباشرة عن كورس (برمجة، تصميم، مونتاج، تسويق)
                  </p>

                  <form class="search-pill-box" data-form="catalog-search">
                    <span class="search-icon">${svgIcon("search")}</span>
                    <input
                      type="search"
                      name="q"
                      value="${e(searchQuery)}"
                      placeholder="ابحث عن كورس، تخصص، أو مدرب..."
                    />
                  </form>
                </div>

                <div>${booksStackImg()}</div>
              </div>

              <div class="filter-bar">
                <div class="filter-chips">${trackChips}</div>
                <span class="muted small-text">${courses.length} كورس متاح</span>
              </div>

              ${
                courseCards
                  ? `
                    <div class="course-grid">${courseCards}</div>
                    ${!searchQuery ? pagination(coursesData, "/catalog") : ""}
                  `
                  : emptyState(
                      "مفيش كورسات مطابقة لبحثك",
                      "جرّب كلمة بحث تانية أو تصفح المسارات التدريبية بالأسفل.",
                    )
              }

              <div class="section-head mt-24" style="margin-top:46px">
                <div>
                  <div class="eyebrow">المسارات والتخصصات</div>
                  <h2>تصفح حسب المسار والتخصص</h2>
                </div>
              </div>

              <div class="class-admin-grid">
                ${classCards || emptyState("لا توجد مسارات", "لم يتم إضافة مسارات تدريبية بعد.")}
              </div>
            </div>
          </section>
        `);
  } catch (error) {
    errorPage(error, "#/");
  }
}

function renderTracks() {
  shell(`
    ${breadcrumb([{ label: "الرئيسية", href: "/" }, { label: "المجالات" }])}
    <section class="section-tight">
      <div class="container">
        <div class="decorated-heading">
          <h1>المجالات التدريبية</h1>
          <p>اختر مجالك ثم الفرع المناسب ليك.</p>
        </div>
        <div style="${CARD_GRID_STYLE}">${trackCards()}</div>
      </div>
    </section>
  `);
}

async function renderTrack(slug, query) {
  const track = TRACKS.find((item) => item.slug === slug);
  if (!track) return pageNotFound();

  const branch = track.branches.find(
    (item) => item.slug === query.get("branch"),
  );
  loadingPage("بنجهز الكورسات...");

  try {
    const allCourses = await fetchAllPaginatedItems(
      "/api/courses/get_all_courses",
      "courses",
    );
    let courses = allCourses.filter(
      (course) => courseTrack(course)?.slug === track.slug,
    );

    if (branch) {
      courses = courses.filter((course) =>
        matchesKeywords(`${course.subject?.name || ""} ${course.title || ""}`, [
          branch.title,
          ...branch.keywords,
        ]),
      );
    }

    const branchCards = track.branches
      .map((item) =>
        imageCard({
          href: `#/track/${track.slug}?branch=${item.slug}`,
          image: item.image,
          title: item.title,
          active: item.slug === branch?.slug,
        }),
      )
      .join("");

    shell(`
      ${breadcrumb([
        { label: "الرئيسية", href: "/" },
        { label: "المجالات", href: "/tracks" },
        ...(branch
          ? [{ label: track.title, href: `/track/${track.slug}` }, { label: branch.title }]
          : [{ label: track.title }]),
      ])}
      <section class="section-tight">
        <div class="container">
          <div class="decorated-heading">
            <h1>${e(track.title)}</h1>
            <p>${e(track.subtitle)}</p>
          </div>

          <div style="${CARD_GRID_STYLE}">${branchCards}</div>

          <div class="section-head" style="margin-top:46px">
            <div><h2>كورسات ${e(branch?.title || track.title)}</h2></div>
            ${branch ? `<a class="text-link" href="#/track/${track.slug}">كل فروع ${e(track.title)} ←</a>` : ""}
          </div>

          ${
            courses.length
              ? `<div class="course-grid">${courses.map((course) => courseCard(course)).join("")}</div>`
              : emptyState(
                  "لا توجد كورسات هنا حتى الآن",
                  "جرّب فرعًا آخر أو تصفح كل الكورسات.",
                  `<a class="btn btn-primary mt-16" href="#/catalog">كل الكورسات</a>`,
                )
          }
        </div>
      </section>
    `);
  } catch (error) {
    errorPage(error, "#/tracks");
  }
}

async function renderBrowse(query) {
  const classId = query.get("class_id");
  const subjectId = query.get("subject_id") || "";
  const teacherId = query.get("teacher_id") || "";
  const searchQ = (query.get("q") || "").trim().toLowerCase();

  if (!classId) {
    go("/catalog");
    return;
  }

  loadingPage("بنبحث عن المدربين والكورسات...");

  try {
    const classData = await api(
      `/api/classes/get_class/${encodeURIComponent(classId)}`,
    );

    const subjects = classData.subjects || [];

    const [teachersFromApi, coursesData] = await Promise.all([
      subjectId
        ? api(
            `/api/courses/get_teachers_by_class_subject?${qs({
              class_id: classId,
              subject_id: subjectId,
            })}`,
          )
        : Promise.resolve(null),

      api(
        `/api/courses/get_all_courses?${qs({
          page: 1,
          limit: 50,
          class_id: classId,
          subject_id: subjectId || undefined,
          teacher_id: teacherId || undefined,
        })}`,
      ),
    ]);

    const courses = coursesData?.courses || [];
    let teachers = [];

    if (teachersFromApi && teachersFromApi.length) {
      const activeSub = subjects.find((s) => s._id === subjectId);

      teachers = teachersFromApi.map((t) => ({
        ...t,
        subjectName: activeSub?.name || "مدرب معتمد",
        classId,
        subjectId,
      }));
    } else {
      teachers = extractUniqueTeachers(courses);
    }

    if (searchQ) {
      teachers = teachers.filter(
        (t) =>
          String(t.name || "")
            .toLowerCase()
            .includes(searchQ) ||
          String(t.subjectName || "")
            .toLowerCase()
            .includes(searchQ),
      );
    }

    const subjectChips = [
      `<a class="filter-chip ${!subjectId ? "active" : ""}" href="#/browse?class_id=${e(classId)}">جميع المدربين</a>`,
      ...subjects.map(
        (sub) => `
              <a
                class="filter-chip ${subjectId === sub._id ? "active" : ""}"
                href="#/browse?class_id=${e(classId)}&subject_id=${e(sub._id)}"
              >${e(sub.name)}</a>
            `,
      ),
    ].join("");

    const teacherCards = teachers
      .map((teacher) =>
        teacherCard(teacher, {
          subjectName: teacher.subjectName,
          classId,
          subjectId: teacher.subjectId || subjectId,
        }),
      )
      .join("");

    const courseCards = courses.map((course) => courseCard(course)).join("");

    shell(`
          ${breadcrumb([
            { label: "الرئيسية", href: "/" },
            { label: "الكورسات", href: "/catalog" },
            { label: classData.name },
          ])}

          <section class="section-tight">
            <div class="container">
              <div class="decorated-heading">
                <h1>مدربو ${e(classData.name)}</h1>
                <p>
                  تعلّم مع نخبة من المدربين المتخصصين في مختلف التخصصات والمهارات
                </p>
              </div>

              <div class="filter-bar">
                <form
                  class="filter-search"
                  data-form="browse-search"
                  data-class-id="${e(classId)}"
                  data-subject-id="${e(subjectId)}"
                >
                  <span>${svgIcon("search")}</span>
                  <input
                    type="search"
                    name="q"
                    value="${e(query.get("q") || "")}"
                    placeholder="ابحث عن مدرب أو تخصص..."
                  />
                </form>

                <div class="filter-chips">${subjectChips}</div>
              </div>

              ${
                teacherCards
                  ? `<div class="teacher-grid">${teacherCards}</div>`
                  : emptyState(
                      "مفيش مدربين مطابقين حاليًا",
                      "جرّب اختيار تخصص تاني أو مسح كلمة البحث.",
                      `<a class="btn btn-soft mt-16" href="#/browse?class_id=${e(classId)}">عرض كل التخصصات</a>`,
                    )
              }

              ${
                courseCards
                  ? `
                <div class="section-head mt-24" style="margin-top:46px">
                  <div>
                    <div class="eyebrow">الكورسات المتاحة</div>
                    <h2>كورسات ${e(classData.name)}</h2>
                  </div>
                </div>

                <div class="course-grid">${courseCards}</div>
              `
                  : ""
              }
            </div>
          </section>
        `);
  } catch (error) {
    errorPage(error, "#/catalog");
  }
}

async function renderTeachers(query) {
  loadingPage("جاري تحميل قائمة المدربين...");

  try {
    const searchQ = (query.get("q") || "").trim().toLowerCase();
    const coursesData = await api(
      "/api/courses/get_all_courses?page=1&limit=100",
    );

    let teachers = extractUniqueTeachers(coursesData?.courses || []);

    if (searchQ) {
      teachers = teachers.filter(
        (t) =>
          String(t.name || "")
            .toLowerCase()
            .includes(searchQ) ||
          String(t.subjectName || "")
            .toLowerCase()
            .includes(searchQ),
      );
    }

    const cards = teachers
      .map((t) =>
        teacherCard(t, {
          subjectName: t.subjectName,
          classId: t.classId,
          subjectId: t.subjectId,
        }),
      )
      .join("");

    shell(`
          ${breadcrumb([
            { label: "الرئيسية", href: "/" },
            { label: "المدربون" },
          ])}

          <section class="section-tight">
            <div class="container">
              <div class="decorated-heading">
                <h1>مدربو منصة تمكين</h1>
                <p>
                  تعرّف على نخبة من المدربين المعتمدين واختر المدرب المناسب لمهارتك
                </p>
              </div>

              <div class="filter-bar">
                <form class="filter-search" data-form="teachers-search">
                  <span>${svgIcon("search")}</span>
                  <input
                    type="search"
                    name="q"
                    value="${e(query.get("q") || "")}"
                    placeholder="ابحث عن مدرب أو تخصص..."
                  />
                </form>

                <span class="muted small-text">${teachers.length} مدرب متاح</span>
              </div>

              ${
                cards
                  ? `<div class="teacher-grid">${cards}</div>`
                  : emptyState(
                      "لا يوجد مدربون مطابقون",
                      "جرّب البحث باسم آخر أو تصفح الكورسات.",
                      `<a class="btn btn-primary mt-16" href="#/catalog">تصفح الكورسات</a>`,
                    )
              }
            </div>
          </section>
        `);
  } catch (error) {
    errorPage(error, "#/");
  }
}

async function renderTeacherProfile(teacherId, query) {
  loadingPage("جاري تحميل ملف المدرب...");

  try {
    const page = Math.max(1, Number(query.get("page") || 1));
    const limit = 12;

    const coursesData = await api(
      `/api/courses/get_all_courses?${qs({
        page,
        limit,
        teacher_id: teacherId,
      })}`,
    );

    const courses = coursesData?.courses || [];
    const totalCourses = Number(
      coursesData?.pagination?.total_courses ?? courses.length,
    );

    const sample = courses[0];
    const teacherName = sample?.teacher?.name || "مدرب معتمد";

    const subjectNames = [
      ...new Set(courses.map((course) => course.subject?.name).filter(Boolean)),
    ];

    const classNames = [
      ...new Set(courses.map((course) => course.class?.name).filter(Boolean)),
    ];

    const specializationText = subjectNames.length
      ? `مدرب ${subjectNames.join("، ")}`
      : "مدرب معتمد";

    const classText =
      classNames.length === 1
        ? classNames[0]
        : classNames.length > 1
          ? "عدة مسارات تدريبية"
          : "";

    const cards = courses
      .map((course) => courseCard(course, { darkButton: true }))
      .join("");

    shell(`
          ${breadcrumb([
            { label: "الرئيسية", href: "/" },
            { label: "المدربون", href: "/teachers" },
            { label: teacherName },
          ])}

          <section class="section-tight">
            <div class="container">
              <div class="teacher-profile-hero">
                <img
                  src="${teacherPhotoUrl(teacherName, teacherId)}"
                  alt="${e(teacherName)}"
                  class="teacher-profile-photo"
                />

                <div class="teacher-profile-info">
                  <h1>${e(teacherName)}</h1>

                  <div class="teacher-profile-role">
                    ${svgIcon("sparkle")} ${e(specializationText)}
                  </div>

                  <p class="teacher-profile-bio">
                    مدرب معتمد على منصة تمكين يقدم كورسات عملية وتطبيقات مباشرة
                    تساعدك على إتقان المهارة والعمل عليها بثقة.
                  </p>

                  <div class="teacher-profile-stats">
                    <span>${svgIcon("teacher")} ${totalCourses} كورس متاح</span>
                    ${classText ? `<span>${svgIcon("home")} ${e(classText)}</span>` : ""}
                    <span>${svgIcon("check")} معتمد من إدارة المنصة</span>
                  </div>

                  <button
                    class="btn btn-primary"
                    type="button"
                    data-action="scroll-teacher-courses"
                    aria-controls="teacher-courses-list"
                  >
                    تصفح كورسات المدرب
                  </button>
                </div>
              </div>

              <div class="section-head" id="teacher-courses-list">
                <div>
                  <h2>جميع كورسات ${e(teacherName)}</h2>
                  <p>
                    كل الكورسات المنشورة والمتاحة لهذا المدرب في مختلف المسارات والتخصصات.
                  </p>
                </div>

                <a class="text-link" href="#/catalog">
                  عرض كل الكورسات ←
                </a>
              </div>

              ${
                cards
                  ? `
                        <div class="course-grid">${cards}</div>
                        ${pagination(coursesData, `/teacher-profile/${teacherId}`)}
                      `
                  : emptyState(
                      "لا توجد كورسات منشورة لهذا المدرب حاليًا",
                      "قد لا يكون لديه كورسات نشطة ومتاحة الآن.",
                      `<a class="btn btn-soft mt-16" href="#/teachers">قائمة المدربين</a>`,
                    )
              }
            </div>
          </section>
        `);
  } catch (error) {
    errorPage(error, "#/teachers");
  }
}

async function renderCourseDetail(courseId) {
  loadingPage("بنحمّل تفاصيل الكورس...");

  try {
    const [course, lessons] = await Promise.all([
      api(`/api/courses/get_course/${encodeURIComponent(courseId)}`),
      api(`/api/lessons/get_course_lessons/${encodeURIComponent(courseId)}`),
    ]);

    const hasAccess = (lessons || []).some(
      (lesson) => !lesson.is_free && lesson.can_watch,
    );

    const subjectName = course.subject?.name || "تخصص عملي";
    const className = course.class?.name || "";
    const teacherName = course.teacher?.name || "مدرب معتمد";
    const teacherId = course.teacher?._id || "";

    const accessDurationText =
      Number.isSafeInteger(course.access_duration_days) &&
      course.access_duration_days >= 1
        ? `إتاحة الكورس لمدة ${course.access_duration_days} يومًا من تاريخ تأكيد الدفع`
        : "إتاحة الكورس مدى الحياة بعد تأكيد الدفع";

    const ctaButton = hasAccess
      ? `<a class="btn btn-primary btn-rect" href="#/learn/${e(courseId)}">متابعة الكورس الآن ←</a>`
      : state.user?.role === "student"
        ? `<button class="btn btn-primary btn-rect" type="button" data-action="buy-course" data-course-id="${e(courseId)}">اشترك في الكورس الآن</button>`
        : !state.user
          ? `<a class="btn btn-primary btn-rect" href="#/login?next=${encodeURIComponent(`/course/${courseId}`)}">سجّل الدخول للاشتراك</a>`
          : `<span class="badge badge-warning">الاشتراك متاح لحسابات المتدربين فقط</span>`;

    const lessonRows = (lessons || [])
      .map(
        (lesson) => `
          <div class="lesson-row">
            <span class="lesson-number">${String(lesson.order).padStart(2, "0")}</span>
            <span class="lesson-copy">
              <strong>${e(lesson.title)}</strong>
              <small>
                ${e(
                  lesson.description ||
                    (lesson.is_free
                      ? "الدرس الأول متاح للمعاينة المجانية"
                      : "متاح بعد الاشتراك في الكورس"),
                )}
              </small>
            </span>
            ${lesson.is_free ? `<span class="badge badge-success">معاينة مجانية</span>` : ""}
            ${
              lesson.can_watch
                ? `<a class="btn btn-soft btn-sm" href="#/learn/${e(courseId)}?lesson=${e(lesson._id)}">شاهد الدرس</a>`
                : `<span class="lesson-lock" title="مقفل حتى الاشتراك">${svgIcon("lock")}</span>`
            }
          </div>
        `,
      )
      .join("");

    shell(`
          ${breadcrumb([
            { label: "الرئيسية", href: "/" },
            { label: "الكورسات", href: "/catalog" },
            ...(className
              ? [
                  {
                    label: className,
                    href: `/browse?class_id=${course.class._id}`,
                  },
                ]
              : []),
            { label: course.title },
          ])}

          <section class="section-tight">
            <div class="container">
              <div class="course-hero-card">
                <div class="course-hero-info">
                  <h1>${e(course.title)}</h1>
                  <div class="course-hero-teacher">مع المدرب: <strong>${e(teacherName)}</strong></div>

                  <div class="pill-tags">
                    ${className ? `<span class="pill-tag">${e(className)}</span>` : ""}
                    <span class="pill-tag">${e(subjectName)}</span>
                    ${course.term ? `<span class="pill-tag">${e(course.term)}</span>` : ""}
                  </div>

                  <p class="course-hero-desc">${e(course.description)}</p>

                  <div class="course-hero-stats">
                    <span>${svgIcon("teacher")} ${lessons.length} درس مرتب</span>
                    ${course.academic_year ? `<span>${svgIcon("clock")} إصدار ${e(course.academic_year)}</span>` : ""}
                    <span>${svgIcon("check")} أول درس مجاني</span>
                  </div>

                  <div class="course-hero-price">
                    السعر: ${money(course.price)}
                    <span>(دفع مرة واحدة)</span>
                  </div>

                  <div class="inline-actions">${ctaButton}</div>
                </div>

                <div class="course-hero-preview">
                  <img
                    src="${courseCoverImage(subjectName)}"
                    alt="${e(course.title)}"
                    class="course-hero-preview-img"
                  />
                  <p class="course-hero-preview-caption">
                    ${e(course.title)}
                    ${className ? ` — ${e(className)}` : ""}
                  </p>
                </div>
              </div>

              <div class="course-body-grid">
                <div style="display:grid;gap:22px">
                  <div class="panel">
                    <div class="panel-title">
                      <h2>ماذا ستتعلم في هذا الكورس؟</h2>
                    </div>

                    <ul class="learn-points">
                      <li><b>${svgIcon("check")}</b> تطبيق عملي منظم لمهارات ${e(subjectName)}</li>
                      <li><b>${svgIcon("check")}</b> تسلسل واضح من الأساسيات حتى المشاريع</li>
                      <li><b>${svgIcon("check")}</b> إمكانية معاينة الدرس الأول مجانًا قبل الاشتراك</li>
                      <li><b>${svgIcon("check")}</b> ${e(accessDurationText)}</li>
                    </ul>
                  </div>

                  <div class="panel">
                    <div class="panel-title">
                      <div>
                        <h2>محتوى الكورس</h2>
                        <p>${lessons.length} درس مرتب</p>
                      </div>
                      <span class="badge badge-success">الدرس الأول مجاني</span>
                    </div>

                    <div class="lesson-list">
                      ${
                        lessonRows ||
                        emptyState(
                          "لسه مفيش دروس مضافة",
                          "المدرب هيضيف دروس الكورس قريبًا.",
                        )
                      }
                    </div>
                  </div>
                </div>

                <aside class="sidebar-stack">
                  <div class="card teacher-mini-card">
                    <img
                      src="${teacherPhotoUrl(teacherName, teacherId)}"
                      alt="${e(teacherName)}"
                      class="teacher-mini-photo"
                    />
                    <h3>${e(teacherName)}</h3>
                    <p>مدرب ${e(subjectName)}</p>
                    ${
                      teacherId
                        ? `<a class="btn btn-soft btn-rect btn-block btn-sm" href="#/teacher-profile/${e(teacherId)}">عرض الملف الشخصي للمدرب</a>`
                        : ""
                    }
                  </div>

                  <div class="card">
                    <h3 style="margin:0 0 8px;color:var(--navy);font-size:16px">تفاصيل الاشتراك</h3>
                    <ul class="sub-details-list">
                      <li><b>${svgIcon("check")}</b> ${e(accessDurationText)}</li>
                      <li><b>${svgIcon("check")}</b> التحديثات والدروس الجديدة ضمن اشتراكك</li>
                      <li><b>${svgIcon("check")}</b> دفع إلكتروني آمن عبر Kashier</li>
                      <li><b>${svgIcon("info")}</b> التفعيل يتم فور وصول تأكيد Webhook من الخادم</li>
                    </ul>
                  </div>
                </aside>
              </div>
            </div>
          </section>
        `);
  } catch (error) {
    errorPage(error, "#/catalog");
  }
}

async function renderLearningRoom(courseId, query) {
  loadingPage("بنجهز مشغل الدروس...");

  try {
    const [course, lessons] = await Promise.all([
      api(`/api/courses/get_course/${encodeURIComponent(courseId)}`),
      api(`/api/lessons/get_course_lessons/${encodeURIComponent(courseId)}`),
    ]);

    if (!lessons.length) {
      shell(`
              ${breadcrumb([{ label: "الكورس", href: `/course/${courseId}` }, { label: "مشاهدة الدروس" }])}
              <section class="section-tight">
                <div class="container">
                  ${emptyState(
                    "لا توجد دروس متاحة",
                    "لم يضف المدرب دروسًا لهذا الكورس بعد.",
                    `<a class="btn btn-primary mt-16" href="#/course/${e(courseId)}">العودة للكورس</a>`,
                  )}
                </div>
              </section>
            `);
      return;
    }

    const watchableLessons = lessons.filter((l) => l.can_watch);

    if (!watchableLessons.length) {
      shell(`
              ${breadcrumb([{ label: "الكورس", href: `/course/${courseId}` }, { label: "مشاهدة الدروس" }])}
              <section class="section-tight">
                <div class="container">
                  ${emptyState(
                    "اشترك لمتابعة الدروس",
                    "هذا الكورس يتطلب اشتراكًا مفعّلًا لمشاهدة الدروس.",
                    `<a class="btn btn-primary mt-16" href="#/course/${e(courseId)}">عرض تفاصيل الاشتراك</a>`,
                  )}
                </div>
              </section>
            `);
      return;
    }

    const requestedLessonId = query.get("lesson");
    const currentLesson =
      watchableLessons.find((l) => l._id === requestedLessonId) ||
      watchableLessons[0];

    let playback = null;
    let playbackError = null;

    try {
      playback = await api(
        `/api/lessons/get_lesson_playback/${encodeURIComponent(currentLesson._id)}`,
      );
    } catch (err) {
      playbackError = err;
      if (err.status !== 409) {
        toast(err.message || "تعذر تحميل بيانات تشغيل الدرس", "error");
      }
    }

    let currentLessonExam = null;
    if (state.user?.role === "student") {
      try {
        const lessonExams = await api(
          `/api/exams/get_lesson_exams/${encodeURIComponent(currentLesson._id)}?page=1&limit=1`,
        );
        currentLessonExam = lessonExams?.exams?.[0] || null;
      } catch {
        // Ignore when unauthorized.
      }
    }

    const currentIndex = lessons.findIndex((l) => l._id === currentLesson._id);
    const prevLesson =
      currentIndex > 0 && lessons[currentIndex - 1].can_watch
        ? lessons[currentIndex - 1]
        : null;
    const nextLesson =
      currentIndex < lessons.length - 1 && lessons[currentIndex + 1].can_watch
        ? lessons[currentIndex + 1]
        : null;

    const progressPercent = Math.round(
      ((currentIndex + 1) / lessons.length) * 100,
    );

    const lessonSidebarItems = lessons
      .map((lesson) => {
        const isActive = lesson._id === currentLesson._id;
        const cls = isActive ? "active" : !lesson.can_watch ? "locked" : "";
        const icon = svgIcon(
          isActive ? "play" : lesson.can_watch ? "check" : "lock",
        );

        return `
              <button
                type="button"
                class="watch-lesson-btn ${cls}"
                data-action="${lesson.can_watch ? "switch-watch-lesson" : ""}"
                data-course-id="${e(courseId)}"
                data-lesson-id="${e(lesson._id)}"
                ${!lesson.can_watch ? "disabled" : ""}
              >
                <span class="watch-lesson-icon">${icon}</span>
                <span class="watch-lesson-text">
                  <strong>${e(lesson.title)}</strong>
                  <small>
                    ${
                      isActive
                        ? "جاري المشاهدة الآن"
                        : lesson.is_free
                          ? "معاينة مجانية"
                          : lesson.can_watch
                            ? "متاح لك"
                            : "مقفل — اشترك للمشاهدة"
                    }
                  </small>
                </span>
              </button>
            `;
      })
      .join("");

    shell(
      `
          <div class="watch-topbar">
            <div class="container watch-topbar-inner">
              <a class="brand" href="#/">
                ${logoImg("brand-logo-img")}
                <span class="brand-name"><strong>تمكين</strong></span>
              </a>

              <p class="watch-course-title">
                ${e(course.title)}
                ${course.class?.name ? ` — ${e(course.class.name)}` : ""}
              </p>

              <div class="inline-actions">
                <div class="watch-progress-wrap">
                  <span>التقدم: ${progressPercent}%</span>
                  <div class="watch-progress-bar">
                    <span style="width:${progressPercent}%"></span>
                  </div>
                </div>
                <a class="btn btn-soft btn-sm" href="#/course/${e(courseId)}">العودة للكورس</a>
              </div>
            </div>
          </div>

          ${breadcrumb([
            { label: "الرئيسية", href: "/" },
            { label: "الكورسات", href: "/catalog" },
            { label: course.title, href: `/course/${courseId}` },
            { label: currentLesson.title },
          ])}

          <section class="section-tight" style="padding-top:10px">
            <div class="container watch-layout">
              <aside class="watch-sidebar">
                <h2>محتوى الكورس والدروس</h2>
                ${lessonSidebarItems}
              </aside>

              <div class="watch-main">
                <div class="lesson-video-player">
                  ${
                    playback?.embed_url
                      ? `
                            <iframe
                              class="bunny-player-frame"
                              src="${e(playback.embed_url)}"
                              title="${e(playback.title || currentLesson.title)}"
                              loading="eager"
                              referrerpolicy="strict-origin-when-cross-origin"
                              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                              allowfullscreen
                            ></iframe>
                          `
                      : `
                            <div class="video-stage video-stage-message">
                              <div class="video-play-circle">${svgIcon(playbackError?.status === 409 ? "clock" : "play")}</div>
                              <h3>${e(currentLesson.title)}</h3>
                              <p>
                                ${e(
                                  playbackError?.message ||
                                    "لم يرجع السيرفر رابط تشغيل صالحًا لهذا الدرس. تأكد من أن الفيديو مرفوع على Bunny Stream.",
                                )}
                              </p>
                            </div>
                          `
                  }
                </div>

                <div class="panel">
                  <div class="panel-title">
                    <div>
                      <h2>${e(currentLesson.title)}</h2>
                      <p>
                        ${e(course.teacher?.name || "مدرب معتمد")}
                        · ${e(course.subject?.name || "")}
                        · ${e(course.class?.name || "")}
                      </p>
                    </div>
                    ${
                      currentLesson.is_free
                        ? `<span class="badge badge-success">معاينة مجانية</span>`
                        : `<span class="badge badge-success">ضمن اشتراكك</span>`
                    }
                  </div>

                  <p class="muted" style="font-size:13.5px;margin:0">
                    ${e(
                      currentLesson.description ||
                        "طبّق الخطوات العملية مع الدرس، ويمكنك الانتقال للدرس التالي من الأسفل.",
                    )}
                  </p>

                  ${
                    currentLessonExam
                      ? `
                    <div class="lesson-exam-link">
                      <div class="lesson-exam-link-copy">
                        <span class="lesson-exam-link-icon" aria-hidden="true">${svgIcon("edit")}</span>
                        <div>
                          <strong>${e(currentLessonExam.title)}</strong>
                          <small>${Number(currentLessonExam.questions?.length || 0)} سؤال · ${Number(currentLessonExam.duration_minutes || 0)} دقيقة · ${Number(currentLessonExam.total_points || 0)} درجة</small>
                        </div>
                      </div>
                      <a class="btn btn-primary btn-sm" href="#/student/exams/${e(currentLessonExam._id)}">الذهاب إلى الاختبار ←</a>
                    </div>
                  `
                      : ""
                  }

                  <div class="watch-nav-row">
                    ${
                      prevLesson
                        ? `<a class="btn btn-soft btn-rect btn-sm" href="#/learn/${e(courseId)}?lesson=${e(prevLesson._id)}">→ الدرس السابق</a>`
                        : `<span class="muted small-text">بداية الكورس</span>`
                    }

                    ${
                      nextLesson
                        ? `<a class="btn btn-primary btn-rect btn-sm" href="#/learn/${e(courseId)}?lesson=${e(nextLesson._id)}">الدرس التالي ←</a>`
                        : !currentLesson.can_watch ||
                            lessons.some((l) => !l.can_watch)
                          ? `<a class="btn btn-primary btn-rect btn-sm" href="#/course/${e(courseId)}">اشترك لفتح باقي الدروس ←</a>`
                          : `<span class="badge badge-success">نهاية الدروس المتاحة ${svgIcon("check")}</span>`
                    }
                  </div>
                </div>

                <div class="panel">
                  <div class="watch-tabs">
                    <button type="button" class="watch-tab active" data-action="watch-tab" data-tab="desc">وصف الدرس</button>
                    <button type="button" class="watch-tab" data-action="watch-tab" data-tab="provider">بيانات التشغيل</button>
                  </div>

                  <div id="watch-tab-desc">
                    <p class="muted" style="margin:0;font-size:13.5px">
                      ${e(currentLesson.description || "لا يوجد وصف إضافي لهذا الدرس.")}
                    </p>
                  </div>

                  <div id="watch-tab-provider" style="display:none">
                    <div class="notice warning">
                      <span>${svgIcon("info")}</span>
                      <span>
                        <strong>مزود الفيديو الخارجي</strong><br>
                        الـBackend يرجع
                        <span dir="ltr">video_provider: ${e(playback?.video_provider || "—")}</span>
                        و
                        <span dir="ltr">video_asset_id: ${e(playback?.video_asset_id || "—")}</span>
                        لتشغيل الفيديو عبر مشغل المزود المعتمد.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        `,
      { header: false },
    );
  } catch (error) {
    errorPage(error, `#/course/${courseId}`);
  }
}

async function renderAbout() {
  shell(`
      ${breadcrumb([{ label: "الرئيسية", href: "/" }, { label: "عن تمكين" }])}
      <section class="section-tight">
        <div class="container">
          <div class="stage-banner-box">
            <div class="eyebrow">عن منصة تمكين</div>
            <h1>منصة كورسات تبني مهاراتك العملية</h1>
            <p>
              تمكين تجمع المتدربين بمدربين في البرمجة، التصميم، المونتاج، التصوير، التسويق، والتواصل الاجتماعي وغيرها في بيئة منظمة وواضحة.
            </p>
          </div>

          <div class="stage-grid">
            <article class="card">
              <h3>مدربون معتمدون</h3>
              <p class="muted small-text">
                تخضع طلبات المدربين لمراجعة إدارة المنصة لضمان جودة المحتوى التدريبي.
              </p>
            </article>

            <article class="card">
              <h3>معاينة مجانية</h3>
              <p class="muted small-text">
                يمكن مشاهدة الدرس الأول من أي كورس مجانًا قبل اتخاذ قرار الاشتراك.
              </p>
            </article>

            <article class="card">
              <h3>دفع إلكتروني آمن</h3>
              <p class="muted small-text">
                يتم الدفع عبر بوابة Kashier، وتفعيل الاشتراك يتم تلقائيًا بعد تأكيد الخادم.
              </p>
            </article>
          </div>

          <div class="center-actions">
            <a class="btn btn-primary" href="#/catalog">استكشف الكورسات الآن ←</a>
          </div>
        </div>
      </section>
    `);
}

async function renderContact() {
  shell(`
      ${breadcrumb([{ label: "الرئيسية", href: "/" }, { label: "تواصل معنا" }])}
      <section class="section-tight">
        <div class="container">
          <div class="form-card wide" style="margin-top:12px">
            <div class="form-head">
              <div class="eyebrow">الدعم والتواصل</div>
              <h1>تواصل مع فريق تمكين</h1>
              <p>عندك استفسار عن الكورسات أو حسابات المدربين؟ ابعتلنا رسالتك.</p>
            </div>

            <form data-form="contact-form">
              <div class="form-grid">
                <div class="field">
                  <label>الاسم</label>
                  <input name="name" required placeholder="اكتب اسمك" />
                </div>

                <div class="field">
                  <label>البريد الإلكتروني</label>
                  <input name="email" type="email" required placeholder="name@example.com" />
                </div>

                <div class="field full">
                  <label>رسالتك</label>
                  <textarea name="message" required placeholder="اكتب تفاصيل استفسارك هنا..."></textarea>
                </div>
              </div>

              <button class="btn btn-primary btn-block" type="submit">إرسال الرسالة</button>
            </form>
          </div>
        </div>
      </section>
    `);
}

async function renderAuth(type, query) {
  const isRegister = type === "register";
  const selectedRole = query.get("role") === "teacher" ? "teacher" : "student";
  const next =
    query.get("next") || (selectedRole === "teacher" ? "/teacher" : "/student");

  shell(`
      <section class="section-tight">
        <div class="container">
          <div class="form-card">
            <div class="form-head">
              ${logoImg("brand-logo-img lg")}
              <div class="eyebrow">حساب تمكين</div>
              <h1>${isRegister ? "ابدأ رحلتك مع تمكين" : "أهلاً بيك من جديد"}</h1>
              <p>
                ${
                  isRegister
                    ? "أنشئ حسابك في خطوات بسيطة."
                    : "سجّل دخولك عشان تكمّل رحلتك في تعلم المهارات."
                }
              </p>
            </div>

            ${
              isRegister
                ? `
              <form data-form="register" data-next="${e(next)}">
                <div class="field">
                  <label for="name">الاسم بالكامل</label>
                  <input id="name" name="name" minlength="2" maxlength="100" autocomplete="name" placeholder="اكتب اسمك" required />
                </div>

                <div class="field">
                  <label for="email">البريد الإلكتروني</label>
                  <input id="email" name="email" type="email" autocomplete="email" placeholder="name@example.com" required />
                </div>

                <div class="field">
                  <label for="password">كلمة المرور</label>
                  <input id="password" name="password" type="password" minlength="8" maxlength="72" autocomplete="new-password" placeholder="8 أحرف على الأقل" required />
                  <small class="field-hint">استخدم 8 أحرف على الأقل.</small>
                </div>

                <div class="field">
                  <label>نوع الحساب</label>
                  <div class="role-choices">
                    <div class="role-choice">
                      <input id="role-student" type="radio" name="role" value="student" ${selectedRole === "student" ? "checked" : ""}>
                      <label for="role-student">
                        <span class="role-icon">${svgIcon("user")}</span>
                        <span>
                          <strong>متدرب</strong>
                          <small>تصفح واشترك في الكورسات</small>
                        </span>
                      </label>
                    </div>

                    <div class="role-choice">
                      <input id="role-teacher" type="radio" name="role" value="teacher" ${selectedRole === "teacher" ? "checked" : ""}>
                      <label for="role-teacher">
                        <span class="role-icon">${svgIcon("teacher")}</span>
                        <span>
                          <strong>مدرب</strong>
                          <small>انشر كورساتك بعد اعتماد الحساب</small>
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                <div class="notice warning" style="margin-bottom:16px">
                  <span>${svgIcon("info")}</span>
                  <span>حساب المدرب يحتاج موافقة إدارة المنصة قبل إنشاء الكورسات والدروس.</span>
                </div>

                <div data-form-error></div>
                <button class="btn btn-primary btn-block" type="submit">إنشاء الحساب ←</button>
              </form>
            `
                : `
              <form data-form="login" data-next="${e(next)}">
                <div class="field">
                  <label for="email">البريد الإلكتروني</label>
                  <input id="email" name="email" type="email" autocomplete="email" placeholder="name@example.com" required />
                </div>

                <div class="field">
                  <label for="password">كلمة المرور</label>
                  <input id="password" name="password" type="password" autocomplete="current-password" placeholder="اكتب كلمة المرور" required />
                </div>

                <div data-form-error></div>
                <button class="btn btn-primary btn-block" type="submit">تسجيل الدخول ←</button>
              </form>
            `
            }

            <p class="form-foot">
              ${
                isRegister
                  ? `عندك حساب بالفعل؟ <a href="#/login?next=${encodeURIComponent(next)}">سجّل الدخول</a>`
                  : `لسه معندكش حساب؟ <a href="#/register">أنشئ حساب جديد</a>`
              }
            </p>
          </div>
        </div>
      </section>
    `);
}

async function renderProfile() {
  if (!requireRole()) return;

  shell(`
      ${breadcrumb([{ label: "الرئيسية", href: "/" }, { label: "إعدادات الحساب" }])}
      <section class="section-tight">
        <div class="container">
          <div class="form-card wide" style="margin-top:12px">
            <div class="panel-title">
              <div>
                <h2>بيانات الحساب</h2>
                <p>حدّث بياناتك الأساسية وتابع حالة حسابك.</p>
              </div>
              ${statusBadge(state.user.account_status)}
            </div>

            <form data-form="profile">
              <div class="form-grid">
                <div class="field full">
                  <label>الاسم</label>
                  <input name="name" value="${e(state.user.name)}" minlength="2" maxlength="100" required />
                </div>
                <div class="field">
                  <label>البريد الإلكتروني</label>
                  <input value="${e(state.user.email)}" disabled />
                </div>
                <div class="field">
                  <label>نوع الحساب</label>
                  <input value="${e(roleName(state.user.role))}" disabled />
                </div>
              </div>

              ${
                state.user.role === "teacher"
                  ? `
                <div class="notice ${state.user.approval_status === "approved" ? "" : "warning"}">
                  <span>${svgIcon("info")}</span>
                  <span>
                    حالة اعتماد المدرب: <strong>${e(statusLabel(state.user.approval_status))}</strong>
                    ${state.user.rejection_reason ? `<br>سبب الرفض: ${e(state.user.rejection_reason)}` : ""}
                  </span>
                </div>
              `
                  : ""
              }

              <div data-form-error></div>
              <button class="btn btn-primary mt-16" type="submit">حفظ التعديلات</button>
            </form>
          </div>
        </div>
      </section>
    `);
}

async function getStudentPayments() {
  const data = await api("/api/payments/get_my_payments?page=1&limit=50");
  return data?.payments || [];
}

async function renderStudentHome() {
  if (!requireRole("student")) return;

  try {
    const payments = await getStudentPayments();
    const successfulCourses = new Map();

    payments
      .filter(
        (payment) =>
          payment.status === "succeeded" &&
          payment.subscription?.has_access &&
          payment.course?._id,
      )
      .forEach((payment) => {
        if (!successfulCourses.has(payment.course._id)) {
          successfulCourses.set(payment.course._id, {
            ...payment.course,
            amount: payment.amount,
            paidAt: payment.paid_at,
          });
        }
      });

    const recent = payments
      .slice(0, 4)
      .map(
        (payment) => `
          <div class="action-item">
            <span>
              <strong>${e(payment.course?.title || "كورس")}</strong>
              <small>${date(payment.createdAt)} · ${money(payment.amount)}</small>
            </span>
            ${statusBadge(payment.status)}
          </div>
        `,
      )
      .join("");

    const cards = [...successfulCourses.values()]
      .slice(0, 3)
      .map(
        (course) => `
              <article class="card">
                <div class="eyebrow">كورس مشترك فيه</div>
                <h3 style="font-size:15px;color:var(--navy);margin:6px 0">${e(course.title || "كورس")}</h3>
                <p class="muted small-text">اشتراكك مؤكد — ${money(course.amount)}</p>
                <a class="btn btn-primary btn-sm mt-16" href="#/learn/${e(course._id)}">متابعة الكورس</a>
              </article>
            `,
      )
      .join("");

    const content = `
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-top"><span class="stat-icon">${svgIcon("courses")}</span><span class="badge badge-success">نشط</span></div>
              <strong class="stat-value">${successfulCourses.size}</strong>
              <span class="stat-label">كورساتك المفعّلة</span>
            </div>
            <div class="stat-card">
              <div class="stat-top"><span class="stat-icon">${svgIcon("wallet")}</span></div>
              <strong class="stat-value">${payments.length}</strong>
              <span class="stat-label">محاولات الدفع</span>
            </div>
            <div class="stat-card">
              <div class="stat-top"><span class="stat-icon">${svgIcon("check")}</span></div>
              <strong class="stat-value">${payments.filter((item) => item.status === "succeeded").length}</strong>
              <span class="stat-label">عمليات دفع ناجحة</span>
            </div>
            <div class="stat-card">
              <div class="stat-top"><span class="stat-icon">${svgIcon("clock")}</span></div>
              <strong class="stat-value">${payments.filter((item) => item.status === "pending").length}</strong>
              <span class="stat-label">عمليات قيد التأكيد</span>
            </div>
          </div>

          <div class="dashboard-grid">
            <div class="panel">
              <div class="panel-title">
                <div><h2>كورساتك</h2><p>الكورسات التي تم تأكيد الدفع لها.</p></div>
                <a class="text-link" href="#/student/courses">عرض الكل ←</a>
              </div>
              ${
                cards
                  ? `<div class="stage-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">${cards}</div>`
                  : emptyState(
                      "لسه مفيش كورسات مفعّلة",
                      "بعد إتمام الدفع وتأكيده، هتلاقي كورساتك هنا.",
                      `<a class="btn btn-primary btn-sm mt-16" href="#/catalog">استكشف الكورسات</a>`,
                    )
              }
            </div>

            <div class="panel">
              <div class="panel-title">
                <div><h2>آخر المدفوعات</h2><p>تابع حالة آخر محاولات الشراء.</p></div>
                <a class="text-link" href="#/student/payments">السجل ←</a>
              </div>
              <div class="action-list">
                ${recent || `<p class="muted small-text">لا توجد عمليات دفع حتى الآن.</p>`}
              </div>
            </div>
          </div>
        `;

    shell(
      dashboard(
        `أهلاً ${state.user.name}`,
        "دي نظرة سريعة على رحلتك التدريبية وكورساتك.",
        "/student",
        content,
        STUDENT_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, "#/catalog");
  }
}

async function renderStudentCourses() {
  if (!requireRole("student")) return;

  try {
    const payments = await getStudentPayments();
    const byCourse = new Map();

    payments
      .filter(
        (payment) => payment.status === "succeeded" && payment.course?._id,
      )
      .forEach((payment) => {
        if (!byCourse.has(payment.course._id)) {
          byCourse.set(payment.course._id, {
            _id: payment.course._id,
            title: payment.course.title,
            price: payment.amount,
            paid_at: payment.paid_at,
            subscription: payment.subscription,
          });
        }
      });

    const cards = [...byCourse.values()]
      .map((course) =>
        courseCard(course, {
          owned: Boolean(course.subscription?.has_access),
          badgeText: course.subscription?.has_access
            ? "اشتراك نشط"
            : "انتهت مدة الوصول",
        }),
      )
      .join("");

    const content = cards
      ? `<div class="course-grid">${cards}</div>`
      : emptyState(
          "كورساتك هتكون هنا",
          "لما تشترك في كورس ويتأكد الدفع، هتقدر تتابع دروسه من الصفحة دي.",
          `<a class="btn btn-primary mt-16" href="#/catalog">تصفح الكورسات</a>`,
        );

    shell(
      dashboard(
        "كورساتي",
        "كل الكورسات التي تم تفعيل اشتراكك فيها.",
        "/student/courses",
        content,
        STUDENT_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, "#/student");
  }
}

async function renderStudentPayments(query) {
  if (!requireRole("student")) return;

  try {
    const page = Math.max(1, Number(query.get("page") || 1));
    const data = await api(
      `/api/payments/get_my_payments?page=${page}&limit=10`,
    );
    const payments = data.payments || [];

    const rows = payments
      .map(
        (payment) => `
          <tr>
            <td>
              <strong>${e(payment.course?.title || "كورس")}</strong>
              <br><small class="muted">${date(payment.createdAt)}</small>
            </td>
            <td>${money(payment.amount)}</td>
            <td>${statusBadge(payment.status)}</td>
            <td>${e(payment.provider_transaction_id || "—")}</td>
            <td>
              ${
                ["failed", "expired", "refunded"].includes(payment.status)
                  ? `<button class="btn btn-soft btn-sm" data-action="retry-payment" data-course-id="${e(payment.course?._id)}">إعادة المحاولة</button>`
                  : payment.status === "pending"
                    ? `<span class="muted">في انتظار تأكيد البوابة</span>`
                    : `<span class="muted">تم التأكيد</span>`
              }
            </td>
          </tr>
        `,
      )
      .join("");

    const content = `
          <div class="panel">
            <div class="panel-title">
              <div><h2>سجل عمليات الدفع</h2><p>كل محاولة شراء مسجلة بحالتها الحالية.</p></div>
              <span class="badge badge-muted">${data.pagination?.total_payments || 0} عملية</span>
            </div>

            ${
              rows
                ? `
                  <div class="data-table-wrap">
                    <table class="data-table">
                      <thead>
                        <tr>
                          <th>الكورس</th>
                          <th>المبلغ</th>
                          <th>الحالة</th>
                          <th>رقم المعاملة</th>
                          <th>الإجراء</th>
                        </tr>
                      </thead>
                      <tbody>${rows}</tbody>
                    </table>
                  </div>
                  ${pagination(data, `/student/payments?${qs({ page })}`)}
                `
                : emptyState(
                    "لا توجد مدفوعات",
                    "ستظهر عمليات الشراء هنا بعد بدء أول محاولة دفع.",
                  )
            }
          </div>
        `;

    shell(
      dashboard(
        "سجل المدفوعات",
        "راجع عمليات الشراء وحالة كل عملية.",
        "/student/payments",
        content,
        STUDENT_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, "#/student");
  }
}

// ======================================================
// Payment Return
// ======================================================

function isPaymentResultPath(pathname = window.location.pathname) {
  const path = normalizeAppPath(pathname);
  return path === "/payment-result" || path === "/payment-result/";
}

function getPaymentReturnMerchantOrderId() {
  const directParams = new URLSearchParams(window.location.search);
  const directOrderId = directParams.get("merchantOrderId");
  if (directOrderId) return directOrderId;

  const route = getPathAndQuery();
  return route.query.get("merchantOrderId");
}

function cleanPaymentReturnUrl() {
  const merchantOrderId = getPaymentReturnMerchantOrderId();
  if (!isPaymentResultPath()) return merchantOrderId;

  const safeHash = merchantOrderId
    ? `#/payment-result?merchantOrderId=${encodeURIComponent(merchantOrderId)}`
    : "#/payment-result";

  const safeUrl = `${APP_BASE_PATH}${safeHash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (currentUrl !== safeUrl) {
    window.history.replaceState(window.history.state, "", safeUrl);
  }

  return merchantOrderId;
}

async function renderPaymentResult() {
  const merchantOrderId =
    state.paymentReturnMerchantOrderId || getPaymentReturnMerchantOrderId();
  const paymentId = sessionStorage.getItem("eduai_pending_payment_id");

  shell(`
      <section class="section-tight">
        <div class="container">
          <div class="payment-hero">
            <div class="payment-symbol pending">${svgIcon("clock")}</div>
            <h1>بنراجع حالة الدفع</h1>
            <p>
              تم الرجوع من بوابة الدفع. بنستعلم من الخادم عن حالة العملية،
              والاشتراك مش هيتفعل إلا بعد تأكيد الدفع من Kashier مباشرة.
            </p>

            <div class="payment-facts">
              <div><strong>قيد المراجعة</strong><small>حالة العملية</small></div>
              <div><strong>تمكين</strong><small>المنصة</small></div>
              <div><strong>Kashier</strong><small>بوابة الدفع</small></div>
            </div>

            <div id="payment-result-status" class="muted small-text">جاري الاتصال بالخادم...</div>

            <div class="payment-actions mt-16">
              <a class="btn btn-primary" href="${appRoute("/")}">الصفحة الرئيسية</a>
              <a class="btn btn-soft" href="${appRoute("/student/courses")}">كورساتي</a>
              <a class="btn btn-soft" href="${appRoute("/student/payments")}">سجل المدفوعات</a>
            </div>
          </div>
        </div>
      </section>
    `);

  const statusNode = document.getElementById("payment-result-status");

  if (!state.user) {
    const nextPath = merchantOrderId
      ? `/payment-result?merchantOrderId=${encodeURIComponent(merchantOrderId)}`
      : "/payment-result";

    statusNode.innerHTML = `
          لازم تسجّل الدخول بنفس الحساب الذي بدأ عملية الشراء لمتابعة نتيجتها.
          <a class="text-link" href="${appRoute(`/login?next=${encodeURIComponent(nextPath)}`)}">تسجيل الدخول والمتابعة ←</a>
          <a class="text-link" href="${appRoute("/")}">العودة للرئيسية</a>
        `;
    return;
  }

  let payment = null;

  for (let attempt = 0; attempt < 10; attempt += 1) {
    if (paymentId) {
      try {
        payment = await api(
          `/api/payments/get_my_payment/${encodeURIComponent(paymentId)}`,
        );
      } catch (error) {
        if (error.status !== 404)
          console.warn("Payment ID lookup failed", error);
        payment = null;
      }
    }

    if (!payment && merchantOrderId) {
      try {
        const data = await getStudentPayments();
        payment =
          data.find((item) => item.merchant_order_id === merchantOrderId) ||
          null;
      } catch (error) {
        console.warn("Payment order lookup failed", error);
      }
    }

    if (
      payment &&
      ["succeeded", "failed", "expired", "refunded"].includes(payment.status)
    ) {
      break;
    }

    if (
      payment &&
      payment.status === "pending" &&
      [1, 3, 5, 7].includes(attempt)
    ) {
      try {
        const reconciled = await api(
          `/api/payments/reconcile/${encodeURIComponent(payment._id)}`,
          {
            method: "POST",
          },
        );
        if (
          reconciled &&
          reconciled.status &&
          reconciled.status !== "pending"
        ) {
          payment = reconciled;
          break;
        }
      } catch (error) {
        console.warn("Payment reconciliation request failed", error);
      }
    }

    statusNode.textContent = `لسه مستنيين تأكيد العملية من بوابة الدفع... (${attempt + 1}/10)`;
    if (attempt < 9) {
      await new Promise((resolve) => window.setTimeout(resolve, 2200));
    }
  }

  if (!payment) {
    statusNode.textContent = merchantOrderId
      ? "لم نعثر على عملية الدفع في هذا الحساب. سجّل الدخول بالحساب الذي بدأ الشراء، ثم افتح سجل المدفوعات."
      : "تعذر تحديد عملية الدفع. افتح سجل المدفوعات من حسابك للتحقق من آخر عملية.";
    return;
  }

  const hero = statusNode.closest(".payment-hero");

  if (payment.status === "succeeded") {
    sessionStorage.removeItem("eduai_pending_payment_id");
    hero.querySelector(".payment-symbol").className = "payment-symbol";
    hero.querySelector(".payment-symbol").innerHTML = svgIcon("check");
    hero.querySelector("h1").textContent = "تم تأكيد الدفع بنجاح";
    hero.querySelector("p").textContent =
      "وصل تأكيد الدفع من الخادم وتم تفعيل اشتراكك. تقدر تبدأ الكورس دلوقتي.";
    hero.querySelector(".payment-facts").innerHTML = `
          <div><strong>${money(payment.amount)}</strong><small>المبلغ</small></div>
          <div><strong>${e(statusLabel(payment.status))}</strong><small>حالة الدفع</small></div>
          <div><strong>${e(payment.provider_transaction_id || "—")}</strong><small>رقم المعاملة</small></div>
        `;
    statusNode.textContent =
      "تم جلب حالة الدفع من حسابك بعد تسجيلها في الخادم.";
    if (redirectAfterPaymentReturn(payment)) return;
  } else {
    if (["failed", "expired"].includes(payment.status)) {
      sessionStorage.removeItem("eduai_pending_payment_id");
    }
    hero.querySelector(".payment-symbol").className =
      `payment-symbol ${payment.status === "pending" ? "pending" : "failed"}`;
    hero.querySelector(".payment-symbol").innerHTML = svgIcon(
      payment.status === "pending" ? "clock" : "close",
    );
    hero.querySelector("h1").textContent =
      payment.status === "pending"
        ? "الدفع ما زال قيد التأكيد"
        : payment.status === "refunded"
          ? "تم استرداد المبلغ"
          : "لم تكتمل عملية الدفع";
    hero.querySelector("p").textContent =
      payment.status === "pending"
        ? "لم يصل تأكيد نهائي بعد. لن يتم إنشاء اشتراك قبل تأكيد Kashier."
        : payment.status === "refunded"
          ? "تم استرداد هذه العملية وإيقاف الاشتراك المرتبط بها."
          : "لم يتم إنشاء اشتراك لهذه المحاولة. يمكنك الرجوع للكورس وإعادة المحاولة.";
    hero.querySelector(".payment-facts").innerHTML = `
          <div><strong>${money(payment.amount)}</strong><small>المبلغ</small></div>
          <div><strong>${e(statusLabel(payment.status))}</strong><small>حالة الدفع</small></div>
          <div><strong>${date(payment.createdAt)}</strong><small>تاريخ العملية</small></div>
        `;
    statusNode.textContent =
      "حالة الدفع مأخوذة من الخادم. لو ظلت قيد التأكيد، راجع سجل المدفوعات بعد قليل.";
    if (redirectAfterPaymentReturn(payment)) return;
  }
}

// ======================================================
// Payments
// ======================================================

async function startCheckout(courseId) {
  if (!requireRole("student")) return;

  try {
    const result = await api("/api/payments/create_payment", {
      method: "POST",
      body: { course_id: courseId },
    });

    const checkout = new URL(result.checkout_url);

    if (
      checkout.protocol !== "https:" ||
      checkout.hostname !== "payments.kashier.io"
    ) {
      throw new Error("رابط الدفع غير موثوق، لم نفتح الصفحة.");
    }

    sessionStorage.setItem("eduai_pending_payment_id", result._id);
    toast(
      result.reused
        ? "هنكمل على جلسة الدفع المفتوحة بالفعل."
        : "تم تجهيز جلسة الدفع بأمان.",
    );
    window.location.assign(checkout.toString());
  } catch (error) {
    toast(error.message || "تعذر بدء الدفع", "error");
  }
}

async function ensureTeacherApproved() {
  if (!requireRole("teacher")) return false;

  if (state.user.approval_status !== "approved") {
    const rejected = state.user.approval_status === "rejected";

    shell(`
          <section class="section-tight">
            <div class="container">
              <div class="stage-banner-box">
                <h1>${rejected ? "طلب الانضمام كمدرب لم تتم الموافقة عليه" : "حسابك قيد المراجعة"}</h1>
                <p>
                  ${
                    rejected
                      ? "راجع سبب الرفض الظاهر أدناه، وتواصل مع إدارة المنصة عند الحاجة."
                      : "شكرًا لانضمامك إلى تمكين. إدارة المنصة هتراجع بيانات حسابك، وبعد الموافقة هتقدر تنشر كورساتك."
                  }
                </p>
              </div>

              <div class="form-card wide" style="margin-top:0">
                <div class="notice ${rejected ? "danger" : "warning"}">
                  <span>${svgIcon("info")}</span>
                  <span>
                    <strong>${rejected ? "حالة الطلب: مرفوض" : "حالة الطلب: قيد المراجعة"}</strong>
                    ${rejected ? `<br>${e(state.user.rejection_reason || "لم يتم إدخال سبب للرفض.")}` : "<br>مش هتظهر أدوات إنشاء الكورسات قبل موافقة الأدمن."}
                  </span>
                </div>
                <a class="btn btn-soft mt-16" href="#/profile">بيانات حسابك</a>
              </div>
            </div>
          </section>
        `);
    return false;
  }

  return true;
}

async function renderTeacherHome() {
  if (!(await ensureTeacherApproved())) return;

  try {
    const data = await api("/api/courses/get_my_courses?page=1&limit=100");
    const courses = data.courses || [];
    const activeCount = courses.filter((course) => course.is_active).length;

    const latestCards = courses
      .slice(0, 4)
      .map(
        (course) => `
          <div class="action-item">
            <span>
              <strong>${e(course.title)}</strong>
              <small>${e(course.class?.name || "")} · ${e(course.subject?.name || "")} · ${money(course.price)}</small>
            </span>
            <a class="btn btn-soft btn-sm" href="#/teacher/courses/${e(course._id)}/lessons">إدارة الدروس</a>
          </div>
        `,
      )
      .join("");

    const content = `
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-top"><span class="stat-icon">${svgIcon("courses")}</span></div>
              <strong class="stat-value">${courses.length}</strong>
              <span class="stat-label">إجمالي الكورسات</span>
            </div>
            <div class="stat-card">
              <div class="stat-top"><span class="stat-icon">${svgIcon("check")}</span></div>
              <strong class="stat-value">${activeCount}</strong>
              <span class="stat-label">كورسات نشطة</span>
            </div>
            <div class="stat-card">
              <div class="stat-top"><span class="stat-icon">${svgIcon("clock")}</span></div>
              <strong class="stat-value">${courses.length - activeCount}</strong>
              <span class="stat-label">كورسات متوقفة</span>
            </div>
            <div class="stat-card">
              <div class="stat-top"><span class="stat-icon">${svgIcon("money")}</span></div>
              <strong class="stat-value">—</strong>
              <span class="stat-label">المستحقات خارج المنصة</span>
            </div>
          </div>

          <div class="dashboard-grid">
            <div class="panel">
              <div class="panel-title">
                <div><h2>آخر كورساتك</h2><p>ابدأ بإدارة المحتوى والدروس.</p></div>
                <a class="text-link" href="#/teacher/courses">عرض الكل ←</a>
              </div>
              <div class="action-list">
                ${latestCards || `<p class="muted small-text">لم تنشئ أي كورس بعد.</p>`}
              </div>
            </div>

            <div class="panel">
              <div class="panel-title">
                <div><h2>ابدأ بخطوة جديدة</h2><p>أنشئ كورسًا وأضف له الدروس.</p></div>
              </div>
              <div class="action-list">
                <div class="action-item">
                  <span><strong>إنشاء كورس جديد</strong><small>حدد المسار والتخصص والسعر.</small></span>
                  <a class="btn btn-primary btn-sm" href="#/teacher/courses/new">إنشاء</a>
                </div>
                <div class="action-item">
                  <span><strong>إدارة محتواك</strong><small>رتب الدروس وحدّث بياناتها.</small></span>
                  <a class="btn btn-soft btn-sm" href="#/teacher/courses">فتح الكورسات</a>
                </div>
              </div>
              <div class="notice warning mt-16">
                <span>${svgIcon("info")}</span>
                <span>تقدر ترفع فيديوهات الدروس مباشرة من صفحة إضافة درس باستخدام Bunny Stream.</span>
              </div>
            </div>
          </div>
        `;

    shell(
      dashboard(
        `أهلاً كابتن ${state.user.name}`,
        "دي مساحة إدارة الكورسات والمحتوى التدريبي.",
        "/teacher",
        content,
        TEACHER_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, "#/teacher");
  }
}

async function renderTeacherCourses(query) {
  if (!(await ensureTeacherApproved())) return;

  try {
    const page = Math.max(1, Number(query.get("page") || 1));
    const data = await api(`/api/courses/get_my_courses?page=${page}&limit=10`);

    const rows = (data.courses || [])
      .map(
        (course) => `
          <tr>
            <td>
              <strong>${e(course.title)}</strong>
              <br><small class="muted">${e(course.class?.name || "")} · ${e(course.subject?.name || "")}</small>
            </td>
            <td>${money(course.price)}</td>
            <td>${statusBadge(course.is_active ? "active" : "suspended")}</td>
            <td>${date(course.createdAt)}</td>
            <td>
              <div class="table-actions">
                <a class="btn btn-soft btn-sm" href="#/teacher/courses/${e(course._id)}/lessons">الدروس</a>
                <a class="btn btn-soft btn-sm" href="#/teacher/courses/${e(course._id)}/edit">تعديل</a>
              </div>
            </td>
          </tr>
        `,
      )
      .join("");

    const content = `
          <div class="panel">
            <div class="panel-title">
              <div><h2>كل الكورسات</h2><p>تقدر تعدّل بيانات الكورس أو تدير الدروس.</p></div>
              <a class="btn btn-primary btn-sm" href="#/teacher/courses/new">+ كورس جديد</a>
            </div>

            ${
              rows
                ? `
                  <div class="data-table-wrap">
                    <table class="data-table">
                      <thead>
                        <tr>
                          <th>الكورس</th>
                          <th>السعر</th>
                          <th>الحالة</th>
                          <th>تاريخ الإنشاء</th>
                          <th>الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody>${rows}</tbody>
                    </table>
                  </div>
                  ${pagination(data, `/teacher/courses?${qs({ page })}`)}
                `
                : emptyState(
                    "لسه معندكش كورسات",
                    "أنشئ أول كورس وحدد المسار والتخصص والسعر.",
                    `<a class="btn btn-primary mt-16" href="#/teacher/courses/new">إنشاء كورس</a>`,
                  )
            }
          </div>
        `;

    shell(
      dashboard(
        "إدارة الكورسات",
        "نظّم الكورسات التي تقدمها على تمكين.",
        "/teacher/courses",
        content,
        TEACHER_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, "#/teacher");
  }
}

async function loadClassesForForms() {
  if (state.classCache.length) return state.classCache;
  state.classCache = await api("/api/classes/get_all_classes");
  return state.classCache;
}

function classOptions(classes, selectedId = "") {
  return `
      <option value="">اختار المسار التدريبي</option>
      ${classes
        .map(
          (item) => `
        <option value="${e(item._id)}" ${selectedId === item._id ? "selected" : ""}>
          ${e(item.name)}
        </option>
      `,
        )
        .join("")}
    `;
}

function subjectOptions(classes, classId, selectedId = "") {
  const selected = classes.find((item) => item._id === classId);
  const subjects = selected?.subjects || [];

  return `
      <option value="">اختار التخصص</option>
      ${subjects
        .map(
          (subject) => `
        <option value="${e(subject._id)}" ${selectedId === subject._id ? "selected" : ""}>
          ${e(subject.name)}
        </option>
      `,
        )
        .join("")}
    `;
}

async function renderCourseForm(courseId = null) {
  if (!(await ensureTeacherApproved())) return;

  try {
    const classes = await loadClassesForForms();
    const course = courseId
      ? await api(`/api/courses/get_my_course/${encodeURIComponent(courseId)}`)
      : null;

    const content = `
          <div class="form-card wide" style="margin:0;width:100%">
            <div class="panel-title">
              <div>
                <h2>${course ? "تعديل بيانات الكورس" : "إنشاء كورس جديد"}</h2>
                <p>حدد البيانات الأساسية للكورس. السعر بالجنيه المصري كرقم صحيح.</p>
              </div>
              <a class="btn btn-soft btn-sm" href="#/teacher/courses">رجوع</a>
            </div>

            <form data-form="${course ? "update-course" : "create-course"}" data-course-id="${e(courseId || "")}">
              <div class="form-grid">
                <div class="field full">
                  <label>عنوان الكورس</label>
                  <input name="title" minlength="3" maxlength="150" value="${e(course?.title || "")}" required placeholder="مثال: أساسيات التصوير الفوتوغرافي" />
                </div>

                <div class="field full">
                  <label>وصف الكورس</label>
                  <textarea name="description" minlength="2" maxlength="5000" required placeholder="اكتب وصفًا واضحًا لمحتوى الكورس والمشاريع العملية...">${e(course?.description || "")}</textarea>
                </div>

                <div class="field">
                  <label>المسار التدريبي</label>
                  <select name="class_id" id="course-class" required>
                    ${classOptions(classes, course?.class?._id || "")}
                  </select>
                </div>

                <div class="field">
                  <label>التخصص</label>
                  <select name="subject_id" id="course-subject" required>
                    ${subjectOptions(classes, course?.class?._id || "", course?.subject?._id || "")}
                  </select>
                </div>

                <div class="field">
                  <label>المستوى أو الدفعة (اختياري)</label>
                  <input name="term" maxlength="50" value="${e(course?.term || "")}" placeholder="الدفعة الأولى" />
                </div>

                <div class="field">
                  <label>سنة الإصدار (اختياري)</label>
                  <input name="academic_year" maxlength="20" value="${e(course?.academic_year || "")}" placeholder="2026 / 2027" />
                </div>

                <div class="field">
                  <label>مدة إتاحة الكورس بعد الشراء (بالأيام)</label>
                  <input name="access_duration_days" type="number" min="1" max="36500" step="1" value="${e(course?.access_duration_days ?? "")}" placeholder="اتركه فارغًا لمدى الحياة" />
                  <small class="field-hint">اترك الحقل فارغًا ليكون الوصول مدى الحياة. مثال: 30 = 30 يومًا.</small>
                </div>

                <div class="field">
                  <label>السعر بالجنيه المصري</label>
                  <input name="price" type="number" min="1" step="1" value="${e(course?.price ?? "")}" required placeholder="مثال: 350" />
                  <small class="field-hint">اكتب مبلغًا صحيحًا بدون كسور.</small>
                </div>
              </div>

              <div data-form-error></div>

              <div class="inline-actions">
                <button class="btn btn-primary" type="submit">${course ? "حفظ التعديلات" : "إنشاء الكورس"}</button>
                <a class="btn btn-soft" href="#/teacher/courses">إلغاء</a>
              </div>
            </form>
          </div>
        `;

    shell(
      dashboard(
        course ? "تعديل الكورس" : "إنشاء كورس",
        "بيانات الكورس التدريبية والتجارية.",
        course ? "/teacher/courses" : "/teacher/courses/new",
        content,
        TEACHER_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, "#/teacher/courses");
  }
}

function relatedDocumentId(value) {
  if (!value) return "";
  if (typeof value === "object") return String(value._id || value.id || "");
  return String(value);
}

async function fetchAllPaginatedItems(endpoint, collectionKey, limit = 100) {
  const firstPage = await api(`${endpoint}?page=1&limit=${limit}`);
  const totalPages = Math.max(
    1,
    Number(firstPage?.pagination?.total_pages || 1),
  );
  const pageRequests = [];

  for (let page = 2; page <= totalPages; page += 1) {
    pageRequests.push(api(`${endpoint}?page=${page}&limit=${limit}`));
  }

  const remainingPages = await Promise.all(pageRequests);
  return [firstPage, ...remainingPages].flatMap((result) =>
    Array.isArray(result?.[collectionKey]) ? result[collectionKey] : [],
  );
}

async function buildExamReferenceMaps(exams, courses, role) {
  const courseMap = new Map(
    (courses || []).map((course) => [String(course._id), course]),
  );
  const courseIds = [
    ...new Set(
      (exams || [])
        .map((exam) => relatedDocumentId(exam.course))
        .filter(Boolean),
    ),
  ];

  const missingCourseIds = courseIds.filter((id) => !courseMap.has(id));
  await Promise.all(
    missingCourseIds.map(async (courseId) => {
      const endpoint =
        role === "admin"
          ? `/api/courses/admin/get_course/${encodeURIComponent(courseId)}`
          : `/api/courses/get_my_course/${encodeURIComponent(courseId)}`;

      try {
        const course = await api(endpoint);
        if (course?._id) courseMap.set(String(course._id), course);
      } catch {
        // Ignore archived course.
      }
    }),
  );

  const lessonMap = new Map();
  await Promise.all(
    courseIds.map(async (courseId) => {
      const endpoint =
        role === "teacher"
          ? `/api/lessons/get_my_course_lessons/${encodeURIComponent(courseId)}`
          : `/api/lessons/get_course_lessons/${encodeURIComponent(courseId)}`;

      try {
        const lessons = await api(endpoint);
        (lessons || []).forEach((lesson) => {
          lessonMap.set(String(lesson._id), lesson);
        });
      } catch {
        // Ignore archived lesson.
      }
    }),
  );

  return { courseMap, lessonMap };
}

async function renderTeacherExams(query) {
  if (!(await ensureTeacherApproved())) return;

  try {
    const page = Math.max(1, Number(query.get("page") || 1));
    const [examData, courses] = await Promise.all([
      api(`/api/exams/get_my_exams?page=${page}&limit=20`),
      fetchAllPaginatedItems("/api/courses/get_my_courses", "courses"),
    ]);

    const exams = examData?.exams || [];
    const { courseMap, lessonMap } = await buildExamReferenceMaps(
      exams,
      courses,
      "teacher",
    );

    const rows = exams
      .map((exam) => {
        const course = courseMap.get(relatedDocumentId(exam.course));
        const lesson = lessonMap.get(relatedDocumentId(exam.lesson));

        return `
        <tr>
          <td>
            <strong>${e(exam.title || "اختبار بدون عنوان")}</strong>
            <br><small class="muted">${Number(exam.questions?.length || 0)} سؤال</small>
          </td>
          <td>${e(course?.title || "كورس غير متاح")}</td>
          <td>${e(lesson?.title || "درس غير متاح")}</td>
          <td>${Number(exam.duration_minutes || 0)} دقيقة</td>
          <td>${Number(exam.total_points || 0)} درجة</td>
          <td>${date(exam.createdAt)}</td>
          <td>
            <a class="btn btn-soft btn-sm" href="#/teacher/exams/${e(exam._id)}">عرض الاختبار</a>
            <a class="btn btn-primary btn-sm" href="#/teacher/exams/${e(exam._id)}/results">نتائج الطلاب</a>
          </td>
        </tr>
      `;
      })
      .join("");

    const courseCards = courses
      .map(
        (course) => `
      <a class="exam-course-card" href="#/teacher/courses/${e(course._id)}/lessons">
        <strong>${e(course.title)}</strong>
        <span>${e(course.class?.name || "")} · ${e(course.subject?.name || "")}</span>
        <small>إدارة دروس الكورس ←</small>
      </a>
    `,
      )
      .join("");

    const content = `
      <div class="panel">
        <div class="panel-title">
          <div>
            <h2>اختبارات كورساتك</h2>
            <p>اعرض الاختبارات التي أنشأتها، وافتح تفاصيل الأسئلة والإجابات الصحيحة.</p>
          </div>
          <a class="btn btn-soft btn-sm" href="#/teacher/courses">إدارة الكورسات</a>
        </div>

        ${
          rows
            ? `
          <div class="data-table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>الاختبار</th>
                  <th>الكورس</th>
                  <th>الدرس</th>
                  <th>المدة</th>
                  <th>الدرجة</th>
                  <th>تاريخ الإنشاء</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
          ${pagination(examData, `/teacher/exams?${qs({ page })}`)}
        `
            : emptyState(
                "لسه معندكش اختبارات",
                "افتح إدارة الدروس واضغط إضافة اختبار بجانب الدرس المطلوب.",
                `<a class="btn btn-primary mt-16" href="#/teacher/courses">عرض كورساتي</a>`,
              )
        }
      </div>

      <div class="panel exam-courses-panel">
        <div class="panel-title">
          <div><h2>كورساتك</h2><p>اختر كورسًا لإدارة دروسه ومعرفة الدروس التي لديها اختبار بالفعل.</p></div>
          <span class="badge badge-muted">${courses.length} كورس</span>
        </div>
        ${
          courseCards
            ? `<div class="exam-course-grid">${courseCards}</div>`
            : emptyState(
                "لا توجد كورسات",
                "أنشئ كورسًا أولًا حتى تتمكن من إضافة اختبارات.",
                `<a class="btn btn-primary mt-16" href="#/teacher/courses/new">إنشاء كورس</a>`,
              )
        }
      </div>
    `;

    shell(
      dashboard(
        "إدارة الاختبارات",
        "تابع اختبارات الدروس التي أضفتها إلى كورساتك.",
        "/teacher/exams",
        content,
        TEACHER_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, "#/teacher");
  }
}

async function renderAdminExams(query) {
  if (!requireRole("admin")) return;

  try {
    const page = Math.max(1, Number(query.get("page") || 1));
    const courseIdFilter = query.get("course_id") || "";
    const publishedFilter = query.get("is_published") || "";
    const filters = {
      page,
      limit: 20,
      course_id: courseIdFilter || undefined,
      is_published: publishedFilter || undefined,
    };

    const [examData, courses] = await Promise.all([
      api(`/api/exams/admin/get_all_exams?${qs(filters)}`),
      fetchAllPaginatedItems("/api/courses/admin/get_all_courses", "courses"),
    ]);

    const exams = examData?.exams || [];
    const { courseMap, lessonMap } = await buildExamReferenceMaps(
      exams,
      courses,
      "admin",
    );

    const courseOptions = courses
      .map(
        (course) => `
      <option value="${e(course._id)}" ${courseIdFilter === String(course._id) ? "selected" : ""}>
        ${e(course.title)}
      </option>
    `,
      )
      .join("");

    const rows = exams
      .map((exam) => {
        const course = courseMap.get(relatedDocumentId(exam.course));
        const lesson = lessonMap.get(relatedDocumentId(exam.lesson));
        const teacherId = relatedDocumentId(exam.teacher);

        return `
        <tr>
          <td>
            <strong>${e(exam.title || "اختبار بدون عنوان")}</strong>
            <br><small class="muted">${Number(exam.questions?.length || 0)} سؤال</small>
          </td>
          <td>${e(course?.title || "كورس غير متاح")}</td>
          <td>${e(lesson?.title || "درس غير متاح")}</td>
          <td><small dir="ltr">${e(teacherId.slice(-8) || "—")}</small></td>
          <td>${exam.is_published ? `<span class="badge badge-success">منشور</span>` : `<span class="badge badge-muted">غير منشور</span>`}</td>
          <td>${date(exam.createdAt)}</td>
          <td><a class="btn btn-soft btn-sm" href="#/admin/exams/${e(exam._id)}">عرض</a></td>
        </tr>
      `;
      })
      .join("");

    const content = `
      <div class="panel">
        <div class="panel-title">
          <div><h2>كل اختبارات المنصة</h2><p>عرض الاختبارات وربطها بالكورسات والدروس لمراجعتها إداريًا.</p></div>
        </div>

        <form class="table-filters exam-list-filters" id="admin-exam-filters" data-form="admin-exam-filters">
          <select name="course_id">
            <option value="">كل الكورسات</option>
            ${courseOptions}
          </select>
          <select name="is_published">
            <option value="" ${!publishedFilter ? "selected" : ""}>كل الحالات</option>
            <option value="true" ${publishedFilter === "true" ? "selected" : ""}>منشور</option>
            <option value="false" ${publishedFilter === "false" ? "selected" : ""}>غير منشور</option>
          </select>
          <button class="btn btn-primary btn-sm" type="submit">تطبيق الفلاتر</button>
          <a class="btn btn-soft btn-sm" href="#/admin/exams">إعادة ضبط</a>
        </form>

        ${
          rows
            ? `
          <div class="data-table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>الاختبار</th>
                  <th>الكورس</th>
                  <th>الدرس</th>
                  <th>معرّف المدرب</th>
                  <th>الحالة</th>
                  <th>تاريخ الإنشاء</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
          ${pagination(examData, `/admin/exams?${qs(filters)}`)}
        `
            : emptyState(
                "لا توجد اختبارات",
                "لا توجد اختبارات تطابق الفلاتر الحالية.",
              )
        }
      </div>
    `;

    shell(
      dashboard(
        "إدارة الاختبارات",
        "مراجعة جميع الاختبارات المسجلة على منصة تمكين.",
        "/admin/exams",
        content,
        ADMIN_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, "#/admin");
  }
}

function clearExamCountdown() {
  if (examCountdownInterval !== null) {
    window.clearInterval(examCountdownInterval);
    examCountdownInterval = null;
  }
}

function examAnswerStorageKey(attemptId) {
  return `eduai_exam_answers_${attemptId}`;
}

function saveStudentExamAnswers(form) {
  if (!form?.dataset.attemptId) return;

  const answers = {};
  form
    .querySelectorAll(".student-exam-choice input:checked")
    .forEach((input) => {
      const questionCard = input.closest("[data-question-id]");
      if (questionCard) answers[questionCard.dataset.questionId] = input.value;
    });

  try {
    sessionStorage.setItem(
      examAnswerStorageKey(form.dataset.attemptId),
      JSON.stringify(answers),
    );
  } catch {
    // Ignore storage issues.
  }
}

function restoreStudentExamAnswers(form) {
  if (!form?.dataset.attemptId) return;

  try {
    const stored = JSON.parse(
      sessionStorage.getItem(examAnswerStorageKey(form.dataset.attemptId)) ||
        "{}",
    );

    Object.entries(stored).forEach(([questionId, value]) => {
      const input = Array.from(
        form.querySelectorAll('input[type="radio"]'),
      ).find(
        (candidate) =>
          candidate.name === `answer_${questionId}` &&
          candidate.value === String(value),
      );
      if (input) input.checked = true;
    });
  } catch {
    // Ignore malformed draft data.
  }
}

function clearStudentExamAnswers(attemptId) {
  if (!attemptId) return;
  try {
    sessionStorage.removeItem(examAnswerStorageKey(attemptId));
  } catch {
    // Ignore.
  }
}

function formatExamTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function startExamCountdown(expiresAt) {
  clearExamCountdown();
  const expiresAtMs = new Date(expiresAt).getTime();
  if (!Number.isFinite(expiresAtMs)) return;

  const updateCountdown = () => {
    const remaining = Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000));
    const timer = document.getElementById("student-exam-timer");
    const timerLabel = document.getElementById("student-exam-timer-label");

    if (timer) {
      timer.textContent = formatExamTime(remaining);
      timer.classList.toggle("is-low", remaining <= 60);
    }
    if (timerLabel && remaining <= 60) {
      timerLabel.textContent = "اقترب الوقت من الانتهاء";
    }

    if (remaining <= 0) {
      clearExamCountdown();
      const form = document.querySelector('form[data-form="submit-exam"]');
      if (
        form &&
        form.dataset.submitting !== "true" &&
        form.dataset.autoSubmitted !== "true"
      ) {
        form.dataset.autoSubmitted = "true";
        form.querySelectorAll('input[type="radio"]').forEach((input) => {
          input.disabled = true;
        });
        toast("انتهى الوقت، جارٍ تسليم إجاباتك.", "error");
        form.requestSubmit();
      }
    }
  };

  updateCountdown();
  examCountdownInterval = window.setInterval(updateCountdown, 1000);
}

function renderStudentExamAttempt(exam, attempt) {
  // The deadline in device time, based on the remaining time sent by the server.
  const deadline = new Date(
    Date.now() + Number(attempt.remaining_seconds) * 1000,
  ).toISOString();
  const questions = Array.isArray(attempt.exam?.questions)
    ? attempt.exam.questions
    : exam.questions || [];
  const questionsHtml = questions
    .map((question, index) => {
      const questionId = String(question._id || "");
      const multipleChoice = question.type === "multiple_choice";
      const options = multipleChoice
        ? (question.options || []).map((label, optionIndex) => ({
            value: String(optionIndex),
            label,
            marker: String.fromCharCode(65 + optionIndex),
          }))
        : [
            { value: "true", label: "صح", icon: "check" },
            { value: "false", label: "خطأ", icon: "close" },
          ];

      return `
      <article class="student-exam-question" data-question-id="${e(questionId)}" data-question-type="${e(question.type)}">
        <div class="student-exam-question-head">
          <span class="student-exam-question-number">${index + 1}</span>
          <span class="student-exam-question-points">${Number(question.points || 0)} درجات</span>
        </div>
        <h3>${e(question.question_text)}</h3>
        <div class="student-exam-choices">
          ${options
            .map((option, optionIndex) => {
              const inputId = `answer-${questionId}-${optionIndex}`;
              return `
              <div class="student-exam-choice">
                <input type="radio" id="${e(inputId)}" name="answer_${e(questionId)}" value="${e(option.value)}" autocomplete="off">
                <label for="${e(inputId)}">
                  <span class="student-exam-choice-marker">${option.icon ? svgIcon(option.icon) : e(option.marker)}</span>
                  <span class="student-exam-choice-text">${e(option.label)}</span>
                  <span class="student-exam-choice-check" aria-hidden="true">${svgIcon("check")}</span>
                </label>
              </div>
            `;
            })
            .join("")}
        </div>
      </article>
    `;
    })
    .join("");

  const lessonId = relatedDocumentId(exam.lesson);
  const courseId = relatedDocumentId(exam.course);

  shell(`
    <section class="section-tight student-exam-page">
      <div class="container student-exam-container">
        ${breadcrumb([
          { label: "كورساتي", href: "/student/courses" },
          { label: "الاختبار" },
        ])}
        <div class="student-exam-topline">
          <a class="text-link" href="#/student/exams/${e(exam._id)}">← تفاصيل الاختبار</a>
          <span class="badge badge-warning">محاولة جارية</span>
        </div>
        <div class="student-exam-attempt-heading">
          <div>
            <span class="eyebrow">${e(exam.title)}</span>
            <h1>حلّ الاختبار</h1>
            <p>اقرأ كل سؤال وحدد إجابتك. يمكنك ترك أي سؤال دون إجابة، لكن لن تُحسب له درجة.</p>
          </div>
          <div class="student-exam-timer-card" role="timer" aria-live="polite">
            <span class="student-exam-timer-icon">${svgIcon("clock")}</span>
            <div>
              <small id="student-exam-timer-label">الوقت المتبقي</small>
              <strong id="student-exam-timer">${formatExamTime(attempt.remaining_seconds)}</strong>
            </div>
          </div>
        </div>
        <form class="student-exam-form" data-form="submit-exam" data-attempt-id="${e(attempt.attempt_id)}" data-exam-id="${e(exam._id)}" data-exam-title="${e(exam.title)}" data-question-count="${questions.length}" data-expires-at="${e(deadline)}" data-course-id="${e(courseId)}" data-lesson-id="${e(lessonId)}">
          <div class="student-exam-form-head">
            <strong>${questions.length} سؤال</strong>
            <span>الإجمالي: ${Number(exam.total_points || 0)} درجة</span>
          </div>
          <div class="student-exam-questions">
            ${questionsHtml || `<div class="empty-state"><h3>لا توجد أسئلة</h3><p>لا يحتوي هذا الاختبار على أسئلة متاحة.</p></div>`}
          </div>
          <div class="student-exam-submit-bar">
            <p>راجع إجاباتك قبل التسليم. بعد التسليم سيتم حساب درجتك تلقائيًا.</p>
            <button class="btn btn-primary" type="submit">تسليم الاختبار</button>
          </div>
        </form>
      </div>
    </section>
  `);

  const attemptForm = document.querySelector('form[data-form="submit-exam"]');
  restoreStudentExamAnswers(attemptForm);
  startExamCountdown(deadline);
}

function renderStudentExamResult(result, exam) {
  clearExamCountdown();
  const courseId = relatedDocumentId(exam.course);
  const lessonId = relatedDocumentId(exam.lesson);
  const percentage = Number(result.percentage || 0);

  shell(`
    <section class="section student-exam-page">
      <div class="container student-exam-container">
        <div class="student-exam-result-card">
          <div class="student-exam-result-symbol">${svgIcon("check")}</div>
          <span class="eyebrow">تم استلام إجاباتك</span>
          <h1>انتهى الاختبار</h1>
          <p>${e(exam.title || result.exam_title || "الاختبار")}</p>
          <div class="student-exam-score">
            <strong>${Number(result.score || 0)} <small>/ ${Number(result.total_points || 0)}</small></strong>
            <span>درجتك النهائية</span>
          </div>
          <div class="student-exam-result-stats">
            <div><strong>${percentage.toFixed(percentage % 1 ? 2 : 0)}%</strong><span>النسبة المئوية</span></div>
            <div><strong>${Number(result.correct_answers_count || 0)}</strong><span>إجابة صحيحة</span></div>
            <div><strong>${Number(result.question_count || exam.questions?.length || 0)}</strong><span>إجمالي الأسئلة</span></div>
          </div>
          <div class="inline-actions center-actions">
            <a class="btn btn-primary" href="#/learn/${e(courseId)}?lesson=${e(lessonId)}">العودة إلى الدرس</a>
            <button class="btn btn-soft" type="button" data-action="review-exam" data-exam-id="${e(exam._id)}">مراجعة إجاباتي</button>
          </div>
          <p class="student-exam-result-note">يمكنك مراجعة أسئلتك وإجاباتك في أي وقت من صفحة الاختبار.</p>
        </div>
      </div>
    </section>
  `);
}

function renderStudentExamReview(review) {
  const answerText = (question, value) => {
    if (value === null) return "لم تجب";
    if (question.type === "true_false") return value ? "صح" : "خطأ";
    return question.options[value];
  };

  const questionsHtml = review.questions
    .map(
      (question, index) => `
        <div class="exam-view-question">
          <div class="exam-view-question-head">
            <strong>${index + 1}. ${e(question.question_text)}</strong>
            <span class="badge ${question.is_correct ? "badge-success" : "badge-warning"}">
              ${question.is_correct ? `${svgIcon("check")} صحيحة` : `${svgIcon("close")} خاطئة`} (${question.earned_points}/${question.points})
            </span>
          </div>
          <p>إجابتك: ${e(answerText(question, question.student_answer))}</p>
          ${question.is_correct ? "" : `<p>الإجابة الصحيحة: <strong>${e(answerText(question, question.correct_answer))}</strong></p>`}
        </div>
      `,
    )
    .join("");

  shell(`
    <section class="section student-exam-page">
      <div class="container student-exam-container">
        <h1>${e(review.exam_title)}</h1>
        <p>درجتك: ${review.score} / ${review.total_points} — خاطئة: ${review.wrong_answers_count} — بدون إجابة: ${review.unanswered_count}</p>
        <div class="exam-view-questions">${questionsHtml}</div>
      </div>
    </section>
  `);
}

async function renderStudentExam(examId) {
  clearExamCountdown();
  if (!requireRole("student")) return;
  loadingPage("بنجهز الاختبار...");

  try {
    const [exam, activeAttempt] = await Promise.all([
      api(`/api/exams/get_exam/${encodeURIComponent(examId)}`),
      api(`/api/exams/get_active_attempt/${encodeURIComponent(examId)}`),
    ]);

    if (activeAttempt) {
      renderStudentExamAttempt(exam, activeAttempt);
      return;
    }

    // 404 means the student has not taken this exam yet.
    try {
      const review = await api(
        `/api/exams/get_attempt_review/${encodeURIComponent(examId)}`,
      );
      renderStudentExamReview(review);
      return;
    } catch (error) {
      if (error.status !== 404) throw error;
    }

    const questionCount = Number(exam.questions?.length || 0);
    shell(`
      <section class="section student-exam-page">
        <div class="container student-exam-container">
          ${breadcrumb([
            { label: "كورساتي", href: "/student/courses" },
            { label: "الاختبار" },
          ])}
          <article class="student-exam-intro">
            <div class="student-exam-intro-mark">${svgIcon("edit")}</div>
            <span class="eyebrow">اختبر فهمك</span>
            <h1>${e(exam.title)}</h1>
            <p>${e(exam.description || "اقرأ التعليمات وابدأ الاختبار عندما تكون مستعدًا.")}</p>
            <div class="student-exam-overview">
              <div><strong>${questionCount}</strong><span>عدد الأسئلة</span></div>
              <div><strong>${Number(exam.duration_minutes || 0)}</strong><span>دقيقة</span></div>
              <div><strong>${Number(exam.total_points || 0)}</strong><span>الدرجة الكلية</span></div>
            </div>
            <div class="student-exam-instructions">
              <strong>قبل أن تبدأ</strong>
              <ul>
                <li>لديك محاولة واحدة فقط.</li>
                <li>سيبدأ الوقت بمجرد الضغط على زر «ابدأ الاختبار».</li>
                <li>يمكنك ترك السؤال دون إجابة، وستكون درجته صفرًا.</li>
                <li>سيتم تسليم إجاباتك تلقائيًا عند انتهاء الوقت.</li>
              </ul>
            </div>
            <button class="btn btn-primary student-exam-start-button" type="button" data-action="start-exam" data-exam-id="${e(exam._id)}">
              ابدأ الاختبار الآن <span aria-hidden="true">←</span>
            </button>
          </article>
        </div>
      </section>
    `);
  } catch (error) {
    errorPage(error, "#/student/courses");
  }
}

// ======================================================
// نتائج الطلاب (للمدرب)
// ======================================================

const ATTEMPT_STATUS = {
  submitted: ["badge-success", "تم التسليم"],
  expired: ["badge-warning", "انتهى الوقت"],
  in_progress: ["badge-muted", "جارية الآن"],
};

function attemptBadge(status) {
  const [cls, label] = ATTEMPT_STATUS[status] || ["badge-muted", status];
  return `<span class="badge ${cls}">${e(label)}</span>`;
}

async function renderExamResults(examId, query) {
  if (!(await ensureTeacherApproved())) return;
  loadingPage("جاري تحميل نتائج الطلاب...");

  try {
    const page = Math.max(1, Number(query.get("page") || 1));
    const data = await api(
      `/api/exams/get_exam_results/${encodeURIComponent(examId)}?${qs({ page, limit: 20 })}`,
    );
    const { exam, stats, results } = data;

    const rows = results
      .map(
        (item) => `
          <tr>
            <td>
              <strong>${e(item.student?.name || "حساب محذوف")}</strong>
              <br><small class="muted">${e(item.student?.email || "")}</small>
            </td>
            <td>${attemptBadge(item.status)}</td>
            <td>${item.status === "submitted" ? `${item.score} / ${item.total_points}` : "—"}</td>
            <td>${item.status === "submitted" ? `${item.percentage}%` : "—"}</td>
            <td>${date(item.submitted_at)}</td>
            <td>${
              item.status === "in_progress"
                ? "—"
                : `<a class="btn btn-soft btn-sm" href="#/teacher/attempts/${e(item.attempt_id)}">عرض الإجابات</a>`
            }</td>
          </tr>
        `,
      )
      .join("");

    const statCard = (icon, value, label) => `
      <div class="stat-card">
        <div class="stat-top"><span class="stat-icon">${svgIcon(icon)}</span></div>
        <strong class="stat-value">${value}</strong>
        <span class="stat-label">${label}</span>
      </div>`;
    const none = stats.submitted_count === 0;

    const content = `
      <div class="stats-grid">
        ${statCard("user", stats.submitted_count, "محاولات مسلّمة")}
        ${statCard("grid", none ? "—" : stats.average_score, "متوسط الدرجات")}
        ${statCard("check", none ? "—" : stats.highest_score, "أعلى درجة")}
        ${statCard("info", none ? "—" : stats.lowest_score, "أقل درجة")}
      </div>

      <div class="panel">
        <div class="panel-title">
          <div><h2>${e(exam.title)}</h2><p>الدرجة الكلية: ${exam.total_points} — ${exam.question_count} سؤال</p></div>
          <a class="btn btn-soft btn-sm" href="#/teacher/exams">رجوع</a>
        </div>
        ${
          rows
            ? `
              <div class="data-table-wrap">
                <table class="data-table">
                  <thead>
                    <tr><th>الطالب</th><th>الحالة</th><th>الدرجة</th><th>النسبة</th><th>تاريخ التسليم</th><th>الإجابات</th></tr>
                  </thead>
                  <tbody>${rows}</tbody>
                </table>
              </div>
              ${pagination(data, `/teacher/exams/${examId}/results`)}
            `
            : emptyState("لا توجد نتائج بعد", "ستظهر درجات الطلاب هنا بعد أن يبدأوا الاختبار.")
        }
      </div>
    `;

    shell(
      dashboard("نتائج الطلاب", "درجات الطلاب في هذا الاختبار.", "/teacher/exams", content, TEACHER_NAV),
    );
  } catch (error) {
    errorPage(error, "#/teacher/exams");
  }
}

async function renderStudentAttempt(attemptId) {
  if (!(await ensureTeacherApproved())) return;
  loadingPage("جاري تحميل إجابات الطالب...");

  try {
    const attempt = await api(
      `/api/exams/get_student_attempt/${encodeURIComponent(attemptId)}`,
    );

    const answerText = (question, value) => {
      if (value === null || value === undefined) return "لم يجب";
      if (question.type === "true_false") return value ? "صح" : "خطأ";
      return question.options[value] ?? "—";
    };

    const questions = attempt.questions
      .map(
        (question, index) => `
          <article class="exam-view-question">
            <div class="exam-view-question-head">
              <strong>${index + 1}. ${e(question.question_text)}</strong>
              <span class="badge ${question.is_correct ? "badge-success" : "badge-warning"}">
                ${question.is_correct ? "صحيحة" : "خاطئة"} (${question.earned_points}/${question.points})
              </span>
            </div>
            <p>إجابة الطالب: ${e(answerText(question, question.student_answer))}</p>
            ${question.is_correct ? "" : `<p>الإجابة الصحيحة: <strong>${e(answerText(question, question.correct_answer))}</strong></p>`}
          </article>
        `,
      )
      .join("");

    const content = `
      <div class="panel exam-view-panel">
        <div class="panel-title">
          <div>
            <h2>${e(attempt.student?.name || "حساب محذوف")}</h2>
            <p>${e(attempt.exam_title)} — الدرجة: ${attempt.score} / ${attempt.total_points} (${attempt.percentage}%)</p>
          </div>
          <a class="btn btn-soft btn-sm" href="#/teacher/exams/${e(attempt.exam_id)}/results">رجوع للنتائج</a>
        </div>
        ${attemptBadge(attempt.status)}
        <div class="exam-view-questions">${questions}</div>
      </div>
    `;

    shell(
      dashboard("إجابات الطالب", "مراجعة المحاولة سؤالًا بسؤال.", "/teacher/exams", content, TEACHER_NAV),
    );
  } catch (error) {
    errorPage(error, "#/teacher/exams");
  }
}

async function renderExamDetails(examId) {
  const role = state.user?.role;
  if (!["student", "teacher", "admin"].includes(role)) {
    go("/login?next=" + encodeURIComponent(routePath()));
    return;
  }

  if (role === "teacher" && !(await ensureTeacherApproved())) return;
  if (role === "admin" && !requireRole("admin")) return;
  if (role === "student" && !requireRole("student")) return;

  const backPath =
    role === "teacher"
      ? "/teacher/exams"
      : role === "admin"
        ? "/admin/exams"
        : "/student/courses";
  const nav =
    role === "teacher"
      ? TEACHER_NAV
      : role === "admin"
        ? ADMIN_NAV
        : STUDENT_NAV;

  try {
    const exam = await api(`/api/exams/get_exam/${encodeURIComponent(examId)}`);
    const courseId = relatedDocumentId(exam.course);
    const lessonId = relatedDocumentId(exam.lesson);

    let course = null;
    let lesson = null;

    try {
      const courseEndpoint =
        role === "teacher"
          ? `/api/courses/get_my_course/${encodeURIComponent(courseId)}`
          : role === "admin"
            ? `/api/courses/admin/get_course/${encodeURIComponent(courseId)}`
            : `/api/courses/get_course/${encodeURIComponent(courseId)}`;
      course = await api(courseEndpoint);
    } catch {
      course = null;
    }

    try {
      if (role === "teacher") {
        lesson = await api(
          `/api/lessons/get_my_lesson/${encodeURIComponent(lessonId)}`,
        );
      } else {
        const lessons = await api(
          `/api/lessons/get_course_lessons/${encodeURIComponent(courseId)}`,
        );
        lesson =
          (lessons || []).find((item) => String(item._id) === lessonId) || null;
      }
    } catch {
      lesson = null;
    }

    const isStaff = role === "teacher" || role === "admin";
    const questionsHtml = (exam.questions || [])
      .map((question, index) => {
        const multipleChoice = question.type === "multiple_choice";
        const options = multipleChoice ? question.options || [] : ["صح", "خطأ"];
        const answerLabel = isStaff
          ? multipleChoice
            ? options[Number(question.correct_answer)]
            : question.correct_answer === true
              ? "صح"
              : question.correct_answer === false
                ? "خطأ"
                : ""
          : "";

        return `
        <article class="exam-view-question">
          <div class="exam-view-question-head">
            <strong>السؤال ${index + 1}</strong>
            <div class="inline-actions">
              <span class="badge badge-muted">${multipleChoice ? "اختيار من متعدد" : "صح أو خطأ"}</span>
              <span class="badge badge-muted">${Number(question.points || 0)} درجة</span>
            </div>
          </div>
          <p class="exam-view-question-text">${e(question.question_text)}</p>
          <div class="exam-view-options">
            ${options
              .map(
                (option, optionIndex) => `
              <div class="exam-view-option">
                <span>${multipleChoice ? String.fromCharCode(65 + optionIndex) : svgIcon(optionIndex === 0 ? "check" : "close")}</span>
                <strong>${e(option)}</strong>
              </div>
            `,
              )
              .join("")}
          </div>
          ${
            isStaff
              ? `
            <div class="exam-answer-key">
              <strong>الإجابة الصحيحة:</strong>
              <span>${e(answerLabel || "غير متاحة")}</span>
            </div>
          `
              : ""
          }
        </article>
      `;
      })
      .join("");

    const content = `
      <div class="panel exam-view-panel">
        <div class="panel-title">
          <div>
            <div class="eyebrow">${e(course?.title || "الكورس")}${lesson?.title ? ` · ${e(lesson.title)}` : ""}</div>
            <h2>${e(exam.title)}</h2>
            <p>${e(exam.description || "لا يوجد وصف إضافي للاختبار.")}</p>
          </div>
          <a class="btn btn-soft btn-sm" href="#${backPath}">رجوع</a>
          ${role === "teacher" ? `<a class="btn btn-primary btn-sm" href="#/teacher/exams/${e(exam._id)}/results">نتائج الطلاب</a>` : ""}
        </div>

        <div class="exam-summary-grid">
          <div><strong>${Number(exam.questions?.length || 0)}</strong><span>سؤال</span></div>
          <div><strong>${Number(exam.duration_minutes || 0)}</strong><span>دقيقة</span></div>
          <div><strong>${Number(exam.total_points || 0)}</strong><span>درجة كلية</span></div>
        </div>

        ${
          !isStaff
            ? `
          <div class="notice info exam-info-notice">
            <span>${svgIcon("info")}</span>
            <span>هذه معاينة لأسئلة الاختبار. بدء المحاولة وتسليم الإجابات وحفظ الدرجة يحتاج إلى API المحاولات.</span>
          </div>
        `
            : ""
        }

        <div class="exam-view-questions">
          ${questionsHtml || `<p class="muted">لا توجد أسئلة في هذا الاختبار.</p>`}
        </div>
      </div>
    `;

    shell(
      dashboard(
        role === "student" ? "عرض الاختبار" : "تفاصيل الاختبار",
        role === "student"
          ? "أسئلة الاختبار المتاحة ضمن اشتراكك. لن تظهر الإجابات الصحيحة هنا."
          : "مراجعة بيانات الاختبار وأسئلته ومفتاح الإجابات.",
        backPath,
        content,
        nav,
      ),
    );
  } catch (error) {
    errorPage(error, `#${backPath}`);
  }
}

async function renderTeacherLessons(courseId) {
  if (!(await ensureTeacherApproved())) return;

  try {
    const [course, lessons, allTeacherExams] = await Promise.all([
      api(`/api/courses/get_my_course/${encodeURIComponent(courseId)}`),
      api(`/api/lessons/get_my_course_lessons/${encodeURIComponent(courseId)}`),
      fetchAllPaginatedItems("/api/exams/get_my_exams", "exams"),
    ]);

    const examsByLesson = new Map(
      allTeacherExams.map((exam) => [relatedDocumentId(exam.lesson), exam]),
    );

    const rows = lessons
      .map((lesson) => {
        const existingExam = examsByLesson.get(String(lesson._id));
        return `
          <tr>
            <td>
              <strong>${e(lesson.title)}</strong>
              <br><small class="muted">${e(lesson.description || "بدون وصف")}</small>
            </td>
            <td>${lesson.order}</td>
            <td>${statusBadge(lesson.is_archived ? "suspended" : "active")}</td>
            <td>${lesson.is_archived ? "مؤرشف" : lesson.is_free ? "معاينة مجانية" : "مدفوع"}</td>
            <td>
              <div class="table-actions">
                <a class="btn btn-soft btn-sm" href="#/teacher/lessons/${e(lesson._id)}/edit">تعديل</a>
                ${
                  existingExam
                    ? `<a class="btn btn-soft btn-sm" href="#/teacher/exams/${e(existingExam._id)}">عرض الاختبار</a>
                       <a class="btn btn-soft btn-sm" href="#/teacher/exams/${e(existingExam._id)}/results">النتائج</a>`
                    : !lesson.is_archived
                      ? `<a class="btn btn-primary btn-sm" href="#/teacher/lessons/${e(lesson._id)}/exam/new">إضافة اختبار</a>`
                      : ""
                }
                ${
                  lesson.is_archived
                    ? `<button class="btn btn-soft btn-sm" data-action="restore-lesson" data-lesson-id="${e(lesson._id)}" data-course-id="${e(courseId)}">استعادة</button>`
                    : `<button class="btn btn-danger btn-sm" data-action="archive-lesson" data-lesson-id="${e(lesson._id)}" data-course-id="${e(courseId)}">أرشفة</button>`
                }
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    const content = `
          <div class="panel">
            <div class="panel-title">
              <div>
                <div class="eyebrow">${e(course.class?.name || "")} · ${e(course.subject?.name || "")}</div>
                <h2>${e(course.title)}</h2>
                <p>أول درس نشط حسب الترتيب هو المعاينة المجانية تلقائيًا.</p>
              </div>
              <div class="inline-actions">
                <a class="btn btn-soft btn-sm" href="#/teacher/courses/${e(courseId)}/edit">تعديل الكورس</a>
                <a class="btn btn-primary btn-sm" href="#/teacher/courses/${e(courseId)}/lessons/new">+ إضافة درس</a>
              </div>
            </div>

            ${
              rows
                ? `
                  <div class="data-table-wrap">
                    <table class="data-table">
                      <thead>
                        <tr>
                          <th>الدرس</th>
                          <th>الترتيب</th>
                          <th>الحالة</th>
                          <th>نوع الإتاحة</th>
                          <th>الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody>${rows}</tbody>
                    </table>
                  </div>
                `
                : emptyState(
                    "لم تضف دروسًا بعد",
                    "ابدأ بإضافة أول درس. أول درس نشط هيكون مجاني للمعاينة.",
                    `<a class="btn btn-primary mt-16" href="#/teacher/courses/${e(courseId)}/lessons/new">إضافة أول درس</a>`,
                  )
            }
          </div>
        `;

    shell(
      dashboard(
        "إدارة الدروس",
        "إدارة محتوى كورس: " + course.title,
        "/teacher/courses",
        content,
        TEACHER_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, "#/teacher/courses");
  }
}

async function renderLessonForm(courseId, lessonId = null) {
  if (!(await ensureTeacherApproved())) return;

  try {
    const [course, lessons] = await Promise.all([
      api(`/api/courses/get_my_course/${encodeURIComponent(courseId)}`),
      api(`/api/lessons/get_my_course_lessons/${encodeURIComponent(courseId)}`),
    ]);

    const lesson = lessonId
      ? await api(`/api/lessons/get_my_lesson/${encodeURIComponent(lessonId)}`)
      : null;

    const nextOrder =
      Math.max(0, ...lessons.map((item) => Number(item.order) || 0)) + 1;

    const content = `
          <div class="form-card wide" style="margin:0;width:100%">
            <div class="panel-title">
              <div>
                <h2>${lesson ? "تعديل الدرس" : "إضافة درس جديد"}</h2>
                <p>${e(course.title)}</p>
              </div>
              <a class="btn btn-soft btn-sm" href="#/teacher/courses/${e(courseId)}/lessons">رجوع للدروس</a>
            </div>

            ${
              !lesson
                ? `
              <div class="notice info" style="margin-bottom:18px">
                <span>${svgIcon("info")}</span>
                <span>ارفع الفيديو مباشرة من جهازك إلى Bunny Stream دون المرور عبر سيرفر المنصة.</span>
              </div>
            `
                : ""
            }

            <form data-form="${lesson ? "update-lesson" : "create-lesson"}" data-course-id="${e(courseId)}" data-lesson-id="${e(lessonId || "")}">
              <div class="form-grid">
                <div class="field full">
                  <label>عنوان الدرس</label>
                  <input name="title" minlength="2" maxlength="150" value="${e(lesson?.title || "")}" required />
                </div>

                <div class="field full">
                  <label>وصف الدرس (اختياري)</label>
                  <textarea name="description" maxlength="2000">${e(lesson?.description || "")}</textarea>
                </div>

                ${
                  lesson
                    ? `
                      <div class="field">
                        <label>رقم الترتيب الحالي</label>
                        <input value="${lesson.order}" disabled />
                      </div>
                      <div class="field">
                        <label>تغيير الترتيب</label>
                        <input type="number" name="order" min="1" step="1" value="${lesson.order}" />
                      </div>
                    `
                    : `
                      <div class="field">
                        <label>ترتيب الدرس</label>
                        <input type="number" name="order" min="1" step="1" value="${nextOrder}" required />
                        <small class="field-hint">لا يمكن تكرار نفس الترتيب داخل الكورس.</small>
                      </div>

                      <div class="field full">
                        <label>ملف الفيديو</label>
                        <input name="video_file" type="file" accept="video/*,.mp4,.mov,.mkv,.webm,.avi,.m4v,.mpeg,.mpg" required />
                        <small class="field-hint">يفضّل MP4 بترميز H.264 لتوافق أفضل مع المتصفحات والأجهزة.</small>
                      </div>

                      <div class="field full video-upload-status" data-video-upload-status hidden>
                        <div class="video-upload-status-text" data-video-upload-message>جاهز للرفع</div>
                        <progress class="video-upload-progress" data-video-upload-progress max="100" value="0"></progress>
                        <small class="field-hint" data-video-upload-detail></small>
                      </div>
                    `
                }
              </div>

              <div data-form-error></div>

              <div class="inline-actions">
                <button class="btn btn-primary" type="submit">${lesson ? "حفظ الدرس" : "رفع الفيديو وإضافة الدرس"}</button>
                <a class="btn btn-soft" href="#/teacher/courses/${e(courseId)}/lessons">إلغاء</a>
              </div>
            </form>
          </div>
        `;

    shell(
      dashboard(
        lesson ? "تعديل الدرس" : "إضافة درس",
        "إدارة محتوى الفيديو داخل الكورس.",
        "/teacher/courses",
        content,
        TEACHER_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, `#/teacher/courses/${courseId}/lessons`);
  }
}

function examOptionRow(index) {
  return `
    <div class="exam-option-row" data-exam-option-row>
      <span class="exam-option-number">${index + 1}</span>
      <input type="text" data-exam-option-input maxlength="300" required aria-label="نص الاختيار ${index + 1}" placeholder="اكتب الاختيار ${index + 1}" />
      <button class="btn btn-soft btn-sm exam-remove-option" type="button" data-action="remove-exam-option" aria-label="حذف الاختيار ${index + 1}">حذف</button>
    </div>
  `;
}

function examQuestionCard(index) {
  return `
    <article class="exam-question-card" data-exam-question-card>
      <div class="exam-question-card-head">
        <strong data-exam-question-title>السؤال ${index + 1}</strong>
        <button class="btn btn-soft btn-sm" type="button" data-action="remove-exam-question">حذف السؤال</button>
      </div>

      <div class="form-grid">
        <div class="field full">
          <label>نص السؤال</label>
          <textarea data-exam-question-text minlength="5" maxlength="1000" required placeholder="اكتب السؤال بوضوح..."></textarea>
        </div>

        <div class="field">
          <label>نوع السؤال</label>
          <select data-exam-question-type required>
            <option value="multiple_choice">اختيار من متعدد</option>
            <option value="true_false">صح أم خطأ</option>
          </select>
        </div>

        <div class="field">
          <label>درجة السؤال</label>
          <input type="number" data-exam-question-points min="1" max="100" step="1" value="1" required />
        </div>

        <div class="field full exam-multiple-choice-fields">
          <label>الاختيارات</label>
          <div class="exam-options-list" data-exam-options-list>
            ${examOptionRow(0)}
            ${examOptionRow(1)}
          </div>
          <div class="exam-options-footer">
            <button class="btn btn-soft btn-sm" type="button" data-action="add-exam-option">+ إضافة اختيار</button>
            <span class="field-hint">يمكن إضافة من اختيارين إلى 6 اختيارات.</span>
          </div>
        </div>

        <div class="field exam-multiple-choice-fields">
          <label>الإجابة الصحيحة</label>
          <select data-exam-correct-option required>
            <option value="0">الاختيار الأول</option>
            <option value="1">الاختيار الثاني</option>
          </select>
        </div>

        <div class="field full exam-true-false-fields" hidden>
          <label>الإجابة الصحيحة</label>
          <select data-exam-true-false-answer disabled required>
            <option value="">اختر الإجابة الصحيحة</option>
            <option value="true">صح</option>
            <option value="false">خطأ</option>
          </select>
        </div>
      </div>
    </article>
  `;
}

function syncExamQuestionCard(card) {
  const type = card.querySelector("[data-exam-question-type]")?.value;
  const isMultipleChoice = type === "multiple_choice";

  card.querySelectorAll(".exam-multiple-choice-fields").forEach((field) => {
    field.hidden = !isMultipleChoice;
    field.querySelectorAll("input, select, button").forEach((control) => {
      control.disabled = !isMultipleChoice;
    });
  });

  card.querySelectorAll(".exam-true-false-fields").forEach((field) => {
    field.hidden = isMultipleChoice;
    field.querySelectorAll("input, select, button").forEach((control) => {
      control.disabled = isMultipleChoice;
    });
  });
}

function syncExamQuestionCardControls(card) {
  const optionRows = Array.from(
    card.querySelectorAll("[data-exam-option-row]"),
  );
  const correctSelect = card.querySelector("[data-exam-correct-option]");
  const previousValue = Number(correctSelect?.value || 0);

  optionRows.forEach((row, index) => {
    const number = row.querySelector(".exam-option-number");
    const input = row.querySelector("[data-exam-option-input]");
    const removeButton = row.querySelector(
      '[data-action="remove-exam-option"]',
    );

    if (number) number.textContent = String(index + 1);
    if (input) input.setAttribute("aria-label", `نص الاختيار ${index + 1}`);
    if (removeButton) {
      removeButton.disabled = optionRows.length <= 2;
      removeButton.setAttribute("aria-label", `حذف الاختيار ${index + 1}`);
    }
  });

  if (correctSelect) {
    const selected = Math.min(
      previousValue,
      Math.max(0, optionRows.length - 1),
    );
    correctSelect.innerHTML = optionRows
      .map(
        (_, index) => `<option value="${index}">الاختيار ${index + 1}</option>`,
      )
      .join("");
    correctSelect.value = String(selected);
  }

  const addOptionButton = card.querySelector('[data-action="add-exam-option"]');
  if (addOptionButton) addOptionButton.disabled = optionRows.length >= 6;
}

function refreshExamQuestionCards(container) {
  const cards = Array.from(
    container.querySelectorAll("[data-exam-question-card]"),
  );

  cards.forEach((card, index) => {
    card.dataset.questionIndex = String(index);
    const title = card.querySelector("[data-exam-question-title]");
    if (title) title.textContent = `السؤال ${index + 1}`;
    syncExamQuestionCardControls(card);
    syncExamQuestionCard(card);

    const removeButton = card.querySelector(
      '[data-action="remove-exam-question"]',
    );
    if (removeButton) removeButton.disabled = cards.length <= 1;
  });

  const questionCount = document.getElementById("exam-question-count");
  if (questionCount) {
    questionCount.textContent =
      cards.length === 1 ? "سؤال واحد" : `${cards.length} أسئلة`;
  }

  const addQuestionButton = document.getElementById("add-exam-question");
  if (addQuestionButton) {
    addQuestionButton.disabled = cards.length >= 100;
    addQuestionButton.textContent =
      cards.length >= 100 ? "وصلت للحد الأقصى (100 سؤال)" : "+ إضافة سؤال";
  }
}

function handleExamBuilderAction(button) {
  const action = button.dataset.action;
  const card = button.closest("[data-exam-question-card]");
  const container = document.getElementById("exam-questions-list");

  if (action === "add-exam-question" && container) {
    const count = container.querySelectorAll(
      "[data-exam-question-card]",
    ).length;
    if (count >= 100) {
      toast("الحد الأقصى للاختبار هو 100 سؤال.", "error");
      return;
    }
    container.insertAdjacentHTML("beforeend", examQuestionCard(count));
    refreshExamQuestionCards(container);
    container.lastElementChild?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
    return;
  }

  if (action === "remove-exam-question" && card && container) {
    if (container.querySelectorAll("[data-exam-question-card]").length <= 1) {
      toast("لازم الاختبار يحتوي على سؤال واحد على الأقل.", "error");
      return;
    }
    card.remove();
    refreshExamQuestionCards(container);
    return;
  }

  if (action === "add-exam-option" && card) {
    const optionsList = card.querySelector("[data-exam-options-list]");
    const count =
      optionsList?.querySelectorAll("[data-exam-option-row]").length || 0;
    if (!optionsList || count >= 6) {
      toast("الحد الأقصى للاختيارات هو 6.", "error");
      return;
    }
    optionsList.insertAdjacentHTML("beforeend", examOptionRow(count));
    syncExamQuestionCardControls(card);
    return;
  }

  if (action === "remove-exam-option" && card) {
    const optionsList = card.querySelector("[data-exam-options-list]");
    const rows = Array.from(
      optionsList?.querySelectorAll("[data-exam-option-row]") || [],
    );
    if (rows.length <= 2) {
      toast("لازم يكون فيه اختيارين على الأقل.", "error");
      return;
    }
    const removedIndex = rows.indexOf(button.closest("[data-exam-option-row]"));
    const correctSelect = card.querySelector("[data-exam-correct-option]");
    let selected = Number(correctSelect?.value || 0);
    button.closest("[data-exam-option-row]")?.remove();
    if (removedIndex < selected) selected -= 1;
    else if (removedIndex === selected) selected = 0;
    syncExamQuestionCardControls(card);
    if (correctSelect) correctSelect.value = String(selected);
  }
}

async function renderExamForm(lessonId) {
  if (!(await ensureTeacherApproved())) return;

  try {
    const lesson = await api(
      `/api/lessons/get_my_lesson/${encodeURIComponent(lessonId)}`,
    );
    const courseId =
      typeof lesson.course === "object" ? lesson.course?._id : lesson.course;
    if (!courseId) throw new Error("تعذر تحديد الكورس المرتبط بهذا الدرس.");

    const [course, lessonExamsData] = await Promise.all([
      api(`/api/courses/get_my_course/${encodeURIComponent(courseId)}`),
      api(
        `/api/exams/get_lesson_exams/${encodeURIComponent(lessonId)}?page=1&limit=1`,
      ),
    ]);

    if (lesson.is_archived) throw new Error("لا يمكن إنشاء اختبار لدرس مؤرشف.");

    const existingExam = lessonExamsData?.exams?.[0];
    if (existingExam) {
      shell(
        dashboard(
          "الاختبار موجود بالفعل",
          "يسمح النظام باختبار واحد فقط لكل درس.",
          "/teacher/courses",
          `
          <div class="panel">
            <div class="notice warning">
              <span>${svgIcon("info")}</span>
              <span>هذا الدرس لديه اختبار بالفعل. لا يمكن إنشاء اختبار آخر لنفس الدرس.</span>
            </div>
            <h2>${e(existingExam.title)}</h2>
            <p class="muted">${e(course.title)} · ${e(lesson.title)}</p>
            <a class="btn btn-primary mt-16" href="#/teacher/exams/${e(existingExam._id)}">عرض الاختبار الحالي</a>
            <a class="btn btn-soft mt-16" href="#/teacher/courses/${e(courseId)}/lessons">العودة للدروس</a>
          </div>
        `,
          TEACHER_NAV,
        ),
      );
      return;
    }

    const content = `
      <div class="form-card wide exam-form-card" style="margin:0;width:100%">
        <div class="panel-title">
          <div>
            <div class="eyebrow">${e(course.title)}</div>
            <h2>إنشاء اختبار جديد</h2>
            <p>الدرس: ${e(lesson.title)}</p>
          </div>
          <a class="btn btn-soft btn-sm" href="#/teacher/courses/${e(courseId)}/lessons">رجوع للدروس</a>
        </div>

        <form data-form="create-exam" data-course-id="${e(courseId)}" data-lesson-id="${e(lessonId)}">
          <div class="form-grid">
            <div class="field full">
              <label>عنوان الاختبار</label>
              <input name="title" minlength="2" maxlength="150" required placeholder="مثال: اختبار الدرس الأول" />
            </div>

            <div class="field full">
              <label>وصف الاختبار (اختياري)</label>
              <textarea name="description" maxlength="2000" placeholder="اكتب تعليمات أو وصفًا مختصرًا للاختبار..."></textarea>
            </div>

            <div class="field">
              <label>مدة الاختبار بالدقائق</label>
              <input type="number" name="duration_minutes" min="1" max="180" step="1" value="30" required />
              <small class="field-hint">من دقيقة واحدة إلى 180 دقيقة.</small>
            </div>
          </div>

          <div class="exam-questions-heading">
            <div>
              <h3>أسئلة الاختبار</h3>
              <p>يمكنك إضافة حتى 100 سؤال، ولكل سؤال درجته وإجابته الصحيحة.</p>
            </div>
            <span class="badge badge-muted" id="exam-question-count">سؤال واحد</span>
          </div>

          <div id="exam-questions-list">${examQuestionCard(0)}</div>

          <button class="btn btn-soft exam-add-question-button" id="add-exam-question" type="button" data-action="add-exam-question">
            + إضافة سؤال
          </button>

          <div data-form-error></div>

          <div class="inline-actions exam-submit-actions">
            <button class="btn btn-primary" type="submit">إنشاء الاختبار</button>
            <a class="btn btn-soft" href="#/teacher/courses/${e(courseId)}/lessons">إلغاء</a>
          </div>
        </form>
      </div>
    `;

    shell(
      dashboard(
        "إنشاء اختبار",
        "إضافة اختبار مرتبط بأحد دروس الكورس.",
        "/teacher/courses",
        content,
        TEACHER_NAV,
      ),
    );

    const questionsContainer = document.getElementById("exam-questions-list");
    if (questionsContainer) refreshExamQuestionCards(questionsContainer);
  } catch (error) {
    errorPage(error, "#/teacher/courses");
  }
}

async function renderLessonEdit(lessonId) {
  if (!(await ensureTeacherApproved())) return;

  try {
    const lesson = await api(
      `/api/lessons/get_my_lesson/${encodeURIComponent(lessonId)}`,
    );
    await renderLessonForm(lesson.course, lessonId);
  } catch (error) {
    errorPage(error, "#/teacher/courses");
  }
}

async function renderAdminHome() {
  if (!requireRole("admin")) return;

  try {
    const [students, teachers, courses] = await Promise.all([
      api("/api/users/get_all_users?role=student&page=1&limit=1"),
      api("/api/users/get_all_users?role=teacher&page=1&limit=1"),
      api("/api/courses/admin/get_all_courses?page=1&limit=1"),
    ]);

    const content = `
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-top"><span class="stat-icon">${svgIcon("user")}</span><span class="badge badge-success">API</span></div>
              <strong class="stat-value">${students.pagination?.total_users ?? "—"}</strong>
              <span class="stat-label">إجمالي المتدربين</span>
            </div>

            <div class="stat-card">
              <div class="stat-top"><span class="stat-icon">${svgIcon("teacher")}</span><span class="badge badge-success">API</span></div>
              <strong class="stat-value">${teachers.pagination?.total_users ?? "—"}</strong>
              <span class="stat-label">إجمالي المدربين</span>
            </div>

            <div class="stat-card">
              <div class="stat-top"><span class="stat-icon">${svgIcon("money")}</span><span class="badge badge-warning">غير متاح</span></div>
              <strong class="stat-value">—</strong>
              <span class="stat-label">إجمالي المبيعات</span>
              <small class="muted small-text">لا يوجد Admin Payments API حاليًا.</small>
            </div>

            <div class="stat-card">
              <div class="stat-top"><span class="stat-icon">${svgIcon("check")}</span><span class="badge badge-warning">غير متاح</span></div>
              <strong class="stat-value">—</strong>
              <span class="stat-label">الاشتراكات الناجحة</span>
              <small class="muted small-text">لا يوجد Admin Subscriptions API حاليًا.</small>
            </div>
          </div>

          <div class="dashboard-grid">
            <div class="panel">
              <div class="panel-title">
                <div><h2>إدارة المنصة</h2><p>${courses.pagination?.total_courses ?? 0} كورس مسجل في النظام.</p></div>
                <a class="text-link" href="#/admin/courses">كل الكورسات ←</a>
              </div>
              <div class="action-list">
                <div class="action-item">
                  <span><strong>طلبات المدربين</strong><small>راجع الطلبات وانتقل للموافقة أو الرفض.</small></span>
                  <a class="btn btn-soft btn-sm" href="#/admin/users?role=teacher&approval_status=pending">مراجعة</a>
                </div>
                <div class="action-item">
                  <span><strong>كتالوج المسارات</strong><small>إدارة المسارات والتخصصات التدريبية.</small></span>
                  <a class="btn btn-soft btn-sm" href="#/admin/catalog">إدارة</a>
                </div>
                <div class="action-item">
                  <span><strong>المستخدمون</strong><small>عرض الحسابات وتغيير حالة الحساب.</small></span>
                  <a class="btn btn-soft btn-sm" href="#/admin/users">عرض</a>
                </div>
              </div>
            </div>

            <div class="panel">
              <div class="panel-title">
                <div><h2>حالة التكامل</h2><p>مصدر البيانات هو الـBackend.</p></div>
                <span class="badge badge-success">متصل</span>
              </div>
              <div class="notice warning">
                <span>${svgIcon("info")}</span>
                <span>مؤشرا المبيعات والاشتراكات لا يمكن حسابهما بدقة من الـAPI الحالية.</span>
              </div>
              <div class="action-item">
                <span><strong>فحص API</strong><small>GET /api/health</small></span>
                <button class="btn btn-soft btn-sm" data-action="health-check">فحص الآن</button>
              </div>
            </div>
          </div>
        `;

    shell(
      dashboard(
        "لوحة الإدارة",
        "نظرة عامة على الحسابات والمسارات والكورسات.",
        "/admin",
        content,
        ADMIN_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, "#/login");
  }
}

async function renderAdminUsers(query) {
  if (!requireRole("admin")) return;

  try {
    const page = Math.max(1, Number(query.get("page") || 1));
    const filters = {
      page,
      limit: 20,
      role: query.get("role") || "",
      approval_status: query.get("approval_status") || "",
      account_status: query.get("account_status") || "",
    };

    const data = await api(`/api/users/get_all_users?${qs(filters)}`);
    const users = data.users || [];

    const rows = users
      .map((user) => {
        const approval =
          user.role === "teacher" ? statusBadge(user.approval_status) : "—";
        const account = statusBadge(user.account_status);
        const actions = [];

        if (user.role === "teacher" && user.approval_status === "pending") {
          actions.push(
            `<button class="btn btn-primary btn-sm" data-action="approve-teacher" data-user-id="${e(user._id)}">موافقة</button>`,
          );
          actions.push(
            `<button class="btn btn-danger btn-sm" data-action="reject-teacher" data-user-id="${e(user._id)}">رفض</button>`,
          );
        }

        if (user.role !== "admin") {
          actions.push(
            user.account_status === "active"
              ? `<button class="btn btn-danger btn-sm" data-action="suspend-user" data-user-id="${e(user._id)}">إيقاف</button>`
              : `<button class="btn btn-soft btn-sm" data-action="activate-user" data-user-id="${e(user._id)}">تفعيل</button>`,
          );
        }

        return `
              <tr>
                <td><strong>${e(user.name)}</strong><br><small class="muted">${e(user.email)}</small></td>
                <td>${e(roleName(user.role))}</td>
                <td>${approval}</td>
                <td>${account}</td>
                <td>${date(user.createdAt)}</td>
                <td>
                  <div class="table-actions">${actions.join("") || "—"}</div>
                  ${user.rejection_reason ? `<small class="muted">سبب الرفض: ${e(user.rejection_reason)}</small>` : ""}
                </td>
              </tr>
            `;
      })
      .join("");

    const filtersHtml = `
          <form class="table-filters" id="admin-user-filters">
            <select name="role">
              <option value="">كل الأدوار</option>
              <option value="student" ${filters.role === "student" ? "selected" : ""}>متدربون</option>
              <option value="teacher" ${filters.role === "teacher" ? "selected" : ""}>المدربون</option>
              <option value="admin" ${filters.role === "admin" ? "selected" : ""}>أدمن</option>
            </select>

            <select name="approval_status">
              <option value="">كل حالات الاعتماد</option>
              <option value="pending" ${filters.approval_status === "pending" ? "selected" : ""}>قيد المراجعة</option>
              <option value="approved" ${filters.approval_status === "approved" ? "selected" : ""}>معتمد</option>
              <option value="rejected" ${filters.approval_status === "rejected" ? "selected" : ""}>مرفوض</option>
            </select>

            <select name="account_status">
              <option value="">كل حالات الحساب</option>
              <option value="active" ${filters.account_status === "active" ? "selected" : ""}>نشط</option>
              <option value="suspended" ${filters.account_status === "suspended" ? "selected" : ""}>موقوف</option>
            </select>

            <button class="btn btn-primary btn-sm" type="submit">تطبيق</button>
          </form>
        `;

    const currentQuery = qs({
      role: filters.role,
      approval_status: filters.approval_status,
      account_status: filters.account_status,
      page,
    });

    const content = `
          <div class="panel">
            <div class="panel-title">
              <div><h2>المستخدمون</h2><p>إدارة المتدربين والمدربين وحالات اعتمادهم.</p></div>
              <span class="badge badge-muted">${data.pagination?.total_users || 0} حساب</span>
            </div>

            ${filtersHtml}

            ${
              rows
                ? `
                  <div class="data-table-wrap">
                    <table class="data-table">
                      <thead>
                        <tr>
                          <th>المستخدم</th>
                          <th>الدور</th>
                          <th>اعتماد المدرب</th>
                          <th>الحساب</th>
                          <th>تاريخ التسجيل</th>
                          <th>الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody>${rows}</tbody>
                    </table>
                  </div>
                  ${pagination(data, `/admin/users?${currentQuery}`)}
                `
                : emptyState(
                    "لا توجد نتائج",
                    "غيّر عوامل التصفية لعرض مستخدمين آخرين.",
                  )
            }
          </div>
        `;

    shell(
      dashboard(
        "إدارة المستخدمين",
        "راجع طلبات المدربين وتحكم في حالة الحسابات.",
        "/admin/users",
        content,
        ADMIN_NAV,
      ),
    );

    const filterForm = document.getElementById("admin-user-filters");
    filterForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(filterForm);
      go(`/admin/users?${qs(Object.fromEntries(formData.entries()))}`);
    });
  } catch (error) {
    errorPage(error, "#/admin");
  }
}

async function renderAdminCatalog() {
  if (!requireRole("admin")) return;

  try {
    const [activeClasses, inactiveClasses] = await Promise.all([
      api("/api/classes/admin/get_all_classes?is_active=true"),
      api("/api/classes/admin/get_all_classes?is_active=false"),
    ]);

    const classes = [...activeClasses, ...inactiveClasses];
    state.classCache = classes.filter((item) => item.is_active);

    const cards = classes
      .map(
        (classItem) => `
          <article class="class-admin-card">
            <div class="class-admin-head">
              <div>
                <div class="eyebrow">${e(stageTitle(classItem.education_stage))}</div>
                <h3 style="margin-top:5px">${e(classItem.name)}</h3>
              </div>
              ${statusBadge(classItem.is_active ? "active" : "suspended")}
            </div>

            <div class="subject-chips">
              ${(classItem.subjects || [])
                .map(
                  (subject) => `
                <span class="subject-chip ${subject.is_active ? "" : "inactive"}">
                  ${e(subject.name)}
                  <button type="button" data-action="edit-subject" data-class-id="${e(classItem._id)}" data-subject-id="${e(subject._id)}" data-subject-name="${e(subject.name)}" title="تعديل">${svgIcon("edit")}</button>
                  <button type="button" data-action="toggle-subject" data-class-id="${e(classItem._id)}" data-subject-id="${e(subject._id)}" data-active="${subject.is_active}" title="${subject.is_active ? "إيقاف" : "تفعيل"}">${svgIcon(subject.is_active ? "close" : "check")}</button>
                </span>
              `,
                )
                .join("")}
            </div>

            <div class="class-actions">
              <button class="btn btn-soft btn-sm" data-action="edit-class" data-class-id="${e(classItem._id)}" data-class-name="${e(classItem.name)}">تعديل المسار</button>
              <button class="btn btn-soft btn-sm" data-action="add-subject" data-class-id="${e(classItem._id)}">+ تخصص</button>
              ${
                classItem.is_active
                  ? `<button class="btn btn-danger btn-sm" data-action="toggle-class" data-class-id="${e(classItem._id)}" data-active="true">إيقاف المسار</button>`
                  : `<button class="btn btn-primary btn-sm" data-action="toggle-class" data-class-id="${e(classItem._id)}" data-active="false">تفعيل المسار</button>`
              }
            </div>
          </article>
        `,
      )
      .join("");

    const content = `
          <div class="panel">
            <div class="panel-title">
              <div><h2>إضافة مسار تدريبي</h2><p>حدد المستوى وأضف التخصصات المرتبطة بالمسار.</p></div>
              <button class="btn btn-navy btn-sm" type="button" data-action="seed-tracks">إنشاء المجالات الأساسية وفروعها</button>
            </div>

            <form data-form="create-class">
              <div class="form-grid">
                <div class="field">
                  <label>اسم المسار</label>
                  <input name="name" minlength="2" maxlength="100" required placeholder="صناعة المحتوى والتسويق" />
                </div>

                <div class="field">
                  <label>المستوى التدريبي</label>
                  <select name="education_stage" required>
                    <option value="">اختار المستوى</option>
                    ${STAGES.map((stage) => `<option value="${stage.value}">${stage.title}</option>`).join("")}
                  </select>
                </div>

                <div class="field full">
                  <label>التخصصات (اكتب كل تخصص في سطر)</label>
                  <textarea name="subjects" placeholder="التصوير الفوتوغرافي&#10;مونتاج الفيديو&#10;تصميم الجرافيك&#10;التسويق الرقمي"></textarea>
                  <small class="field-hint">اختياري — بحد أقصى 20 تخصصًا، كل تخصص في سطر.</small>
                </div>
              </div>

              <div data-form-error></div>
              <button class="btn btn-primary" type="submit">إضافة المسار</button>
            </form>
          </div>

          <div class="panel mt-16">
            <div class="panel-title">
              <div><h2>المسارات والتخصصات</h2><p>تعطيل المسار أو التخصص يمنع استخدامه في الكورسات الجديدة.</p></div>
              <span class="badge badge-muted">${classes.length} مسار</span>
            </div>

            <div class="class-admin-grid">
              ${cards || emptyState("لا توجد مسارات", "ابدأ بإضافة أول مسار تدريبي.")}
            </div>
          </div>
        `;

    shell(
      dashboard(
        "كتالوج المسارات والتخصصات",
        "إدارة المسارات والتخصصات المتاحة على المنصة.",
        "/admin/catalog",
        content,
        ADMIN_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, "#/admin");
  }
}

async function renderAdminCourses(query) {
  if (!requireRole("admin")) return;

  try {
    const page = Math.max(1, Number(query.get("page") || 1));
    const isActive = query.get("is_active") || "";

    const data = await api(
      `/api/courses/admin/get_all_courses?${qs({ page, limit: 20, is_active: isActive })}`,
    );

    const rows = (data.courses || [])
      .map(
        (course) => `
          <tr>
            <td>
              <strong>${e(course.title)}</strong>
              <br><small class="muted">${e(course.teacher?.name || "")} · ${e(course.class?.name || "")} · ${e(course.subject?.name || "")}</small>
            </td>
            <td>${money(course.price)}</td>
            <td>${statusBadge(course.is_active ? "active" : "suspended")}</td>
            <td>${date(course.createdAt)}</td>
            <td>
              <div class="table-actions">
                <a class="btn btn-soft btn-sm" href="#/admin/courses/${e(course._id)}/edit">تفاصيل وتعديل</a>
                ${
                  course.is_active
                    ? `<button class="btn btn-danger btn-sm" data-action="admin-course-status" data-course-id="${e(course._id)}" data-active="true">إيقاف</button>`
                    : `<button class="btn btn-primary btn-sm" data-action="admin-course-status" data-course-id="${e(course._id)}" data-active="false">تفعيل</button>`
                }
              </div>
            </td>
          </tr>
        `,
      )
      .join("");

    const content = `
          <div class="panel">
            <div class="panel-title">
              <div><h2>كل الكورسات</h2><p>راجع بيانات الكورسات وتحكم في إتاحتها للمشتركين الجدد.</p></div>
              <span class="badge badge-muted">${data.pagination?.total_courses || 0} كورس</span>
            </div>

            <div class="filter-bar">
              <div class="filter-chips">
                <a class="filter-chip ${!isActive ? "active" : ""}" href="#/admin/courses">الكل</a>
                <a class="filter-chip ${isActive === "true" ? "active" : ""}" href="#/admin/courses?is_active=true">نشط</a>
                <a class="filter-chip ${isActive === "false" ? "active" : ""}" href="#/admin/courses?is_active=false">متوقف</a>
              </div>
            </div>

            ${
              rows
                ? `
                  <div class="data-table-wrap">
                    <table class="data-table">
                      <thead>
                        <tr>
                          <th>الكورس</th>
                          <th>السعر</th>
                          <th>الحالة</th>
                          <th>تاريخ الإضافة</th>
                          <th>الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody>${rows}</tbody>
                    </table>
                  </div>
                  ${pagination(data, `/admin/courses?${qs({ is_active: isActive, page })}`)}
                `
                : emptyState(
                    "لا توجد كورسات",
                    "الكورسات التي ينشئها المدربون ستظهر هنا.",
                  )
            }
          </div>
        `;

    shell(
      dashboard(
        "إدارة الكورسات",
        "مراجعة وإيقاف أو تفعيل الكورسات المنشورة.",
        "/admin/courses",
        content,
        ADMIN_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, "#/admin");
  }
}

async function renderAdminCourseEdit(courseId) {
  if (!requireRole("admin")) return;

  try {
    const [course, classes] = await Promise.all([
      api(`/api/courses/admin/get_course/${encodeURIComponent(courseId)}`),
      loadClassesForForms(),
    ]);

    const activeClasses = classes.filter((item) => item.is_active);

    const content = `
          <div class="form-card wide" style="margin:0;width:100%">
            <div class="panel-title">
              <div>
                <h2>مراجعة الكورس وتعديل بياناته</h2>
                <p>الكورس بواسطة ${e(course.teacher?.name || "مدرب")}</p>
              </div>
              <a class="btn btn-soft btn-sm" href="#/admin/courses">رجوع</a>
            </div>

            <form data-form="admin-update-course" data-course-id="${e(courseId)}">
              <div class="form-grid">
                <div class="field full">
                  <label>عنوان الكورس</label>
                  <input name="title" value="${e(course.title)}" minlength="3" maxlength="150" required />
                </div>

                <div class="field full">
                  <label>الوصف</label>
                  <textarea name="description" required>${e(course.description)}</textarea>
                </div>

                <div class="field">
                  <label>المسار</label>
                  <select name="class_id" id="course-class" required>
                    ${classOptions(activeClasses, course.class?._id || "")}
                  </select>
                </div>

                <div class="field">
                  <label>التخصص</label>
                  <select name="subject_id" id="course-subject" required>
                    ${subjectOptions(activeClasses, course.class?._id || "", course.subject?._id || "")}
                  </select>
                </div>

                <div class="field">
                  <label>السعر (ج.م)</label>
                  <input name="price" type="number" min="1" step="1" value="${course.price}" required />
                </div>

                <div class="field">
                  <label>المستوى أو الدفعة</label>
                  <input name="term" value="${e(course.term || "")}" maxlength="50" />
                </div>

                <div class="field">
                  <label>سنة الإصدار</label>
                  <input name="academic_year" value="${e(course.academic_year || "")}" maxlength="20" />
                </div>

                <div class="field">
                  <label>مدة إتاحة الكورس بعد الشراء (بالأيام)</label>
                  <input name="access_duration_days" type="number" min="1" max="36500" step="1" value="${e(course.access_duration_days ?? "")}" placeholder="اتركه فارغًا لمدى الحياة" />
                  <small class="field-hint">اتركه فارغًا ليكون الوصول مدى الحياة.</small>
                </div>
              </div>

              <div data-form-error></div>
              <button class="btn btn-primary" type="submit">حفظ التعديلات</button>
            </form>

            <hr class="divider">

            <div class="inline-actions">
              <strong class="small-text">
                حالة الكورس: ${statusBadge(course.is_active ? "active" : "suspended")}
              </strong>
              ${
                course.is_active
                  ? `<button class="btn btn-danger btn-sm" data-action="admin-course-status" data-course-id="${e(courseId)}" data-active="true">إيقاف الكورس</button>`
                  : `<button class="btn btn-primary btn-sm" data-action="admin-course-status" data-course-id="${e(courseId)}" data-active="false">تفعيل الكورس</button>`
              }
            </div>
          </div>
        `;

    shell(
      dashboard(
        "تفاصيل الكورس",
        "تعديل معلومات الكورس وإتاحته.",
        "/admin/courses",
        content,
        ADMIN_NAV,
      ),
    );
  } catch (error) {
    errorPage(error, "#/admin/courses");
  }
}

// ======================================================
// Actions
// ======================================================

async function actionClick(button) {
  const action = button.dataset.action;
  if (!action) return;

  button.disabled = true;

  try {
    switch (action) {
      case "toggle-menu":
        document.getElementById("main-nav")?.classList.toggle("open");
        break;

      case "scroll-teacher-courses": {
        const section = document.getElementById("teacher-courses-list");
        if (!section) {
          toast("قسم كورسات المدرب غير موجود في الصفحة الحالية.", "error");
          break;
        }
        section.scrollIntoView({ behavior: "smooth", block: "start" });
        section.setAttribute("tabindex", "-1");
        section.focus({ preventScroll: true });
        break;
      }

      case "logout":
        try {
          await api("/api/users/logout", { method: "POST" });
        } catch {
          // Ignore logout errors.
        }
        state.user = null;
        toast("تم تسجيل الخروج.");
        go("/");
        break;

      case "buy-course":
      case "retry-payment":
        await startCheckout(button.dataset.courseId);
        break;

      case "switch-watch-lesson":
        go(
          `/learn/${button.dataset.courseId}?lesson=${button.dataset.lessonId}`,
        );
        break;

      case "start-exam": {
        await api(
          `/api/exams/start_exam/${encodeURIComponent(button.dataset.examId)}`,
          {
            method: "POST",
          },
        );
        toast("بدأ الاختبار. بالتوفيق!");
        await renderStudentExam(button.dataset.examId);
        break;
      }

      case "review-exam": {
        await renderStudentExam(button.dataset.examId);
        break;
      }

      case "watch-tab": {
        const tab = button.dataset.tab;
        document.querySelectorAll(".watch-tab").forEach((el) => {
          el.classList.toggle("active", el === button);
        });
        const descEl = document.getElementById("watch-tab-desc");
        const provEl = document.getElementById("watch-tab-provider");
        if (descEl) descEl.style.display = tab === "desc" ? "block" : "none";
        if (provEl)
          provEl.style.display = tab === "provider" ? "block" : "none";
        break;
      }

      case "approve-teacher":
        await api(`/api/users/approve_teacher/${button.dataset.userId}`, {
          method: "PATCH",
        });
        toast("تم اعتماد المدرب بنجاح.");
        await render();
        break;

      case "reject-teacher": {
        const reason = window.prompt("اكتب سبب رفض طلب المدرب:");
        if (reason === null) break;
        if (!reason.trim()) {
          toast("سبب الرفض مطلوب.", "error");
          break;
        }
        await api(`/api/users/reject_teacher/${button.dataset.userId}`, {
          method: "PATCH",
          body: { rejection_reason: reason.trim() },
        });
        toast("تم رفض طلب المدرب وتسجيل السبب.");
        await render();
        break;
      }

      case "suspend-user":
        if (!window.confirm("هل تريد إيقاف هذا الحساب؟")) break;
        await api(`/api/users/suspend_user/${button.dataset.userId}`, {
          method: "PATCH",
        });
        toast("تم إيقاف الحساب.");
        await render();
        break;

      case "activate-user":
        await api(`/api/users/activate_user/${button.dataset.userId}`, {
          method: "PATCH",
        });
        toast("تم تفعيل الحساب.");
        await render();
        break;

      case "seed-tracks": {
        if (!window.confirm("إضافة البرمجة والتصميم والمونتاج والتسويق بفروعهم؟")) break;
        const lists = await Promise.all([
          api("/api/classes/admin/get_all_classes?is_active=true"),
          api("/api/classes/admin/get_all_classes?is_active=false"),
        ]);
        const existing = lists.flat();

        for (const track of TRACKS) {
          const current = existing.find(
            (item) => normalizeText(item.name) === normalizeText(track.title),
          );

          if (!current) {
            await api("/api/classes/create_class", {
              method: "POST",
              body: {
                name: track.title,
                education_stage: "primary",
                subjects: track.branches.map((branch) => ({ name: branch.title })),
              },
            });
            continue;
          }

          const names = new Set(
            (current.subjects || []).map((item) => normalizeText(item.name)),
          );
          for (const branch of track.branches) {
            if (names.has(normalizeText(branch.title))) continue;
            await api(`/api/classes/add_subject/${current._id}`, {
              method: "POST",
              body: { name: branch.title },
            });
          }
        }

        toast("تم تجهيز المجالات وفروعها.");
        state.classCache = [];
        await render();
        break;
      }

      case "toggle-class": {
        const active = button.dataset.active === "true";
        const endpoint = active ? "deactivate_class" : "activate_class";
        await api(`/api/classes/${endpoint}/${button.dataset.classId}`, {
          method: "PATCH",
        });
        toast(active ? "تم إيقاف المسار." : "تم تفعيل المسار.");
        state.classCache = [];
        await render();
        break;
      }

      case "edit-class": {
        const name = window.prompt(
          "اسم المسار الجديد:",
          button.dataset.className || "",
        );
        if (name === null) break;
        if (name.trim().length < 2) {
          toast("اسم المسار قصير جدًا.", "error");
          break;
        }
        await api(`/api/classes/update_class/${button.dataset.classId}`, {
          method: "PATCH",
          body: { name: name.trim() },
        });
        toast("تم تحديث المسار.");
        state.classCache = [];
        await render();
        break;
      }

      case "add-subject": {
        const name = window.prompt("اسم التخصص الجديد:");
        if (name === null) break;
        if (name.trim().length < 2) {
          toast("اسم التخصص قصير جدًا.", "error");
          break;
        }
        await api(`/api/classes/add_subject/${button.dataset.classId}`, {
          method: "POST",
          body: { name: name.trim() },
        });
        toast("تمت إضافة التخصص.");
        state.classCache = [];
        await render();
        break;
      }

      case "edit-subject": {
        const name = window.prompt(
          "اسم التخصص الجديد:",
          button.dataset.subjectName || "",
        );
        if (name === null) break;
        if (name.trim().length < 2) {
          toast("اسم التخصص قصير جدًا.", "error");
          break;
        }
        await api(
          `/api/classes/update_subject/${button.dataset.classId}/${button.dataset.subjectId}`,
          {
            method: "PATCH",
            body: { name: name.trim() },
          },
        );
        toast("تم تحديث التخصص.");
        state.classCache = [];
        await render();
        break;
      }

      case "toggle-subject": {
        const active = button.dataset.active === "true";
        const endpoint = active ? "deactivate_subject" : "activate_subject";
        await api(
          `/api/classes/${endpoint}/${button.dataset.classId}/${button.dataset.subjectId}`,
          {
            method: "PATCH",
          },
        );
        toast(active ? "تم إيقاف التخصص." : "تم تفعيل التخصص.");
        state.classCache = [];
        await render();
        break;
      }

      case "admin-course-status": {
        const active = button.dataset.active === "true";
        const endpoint = active ? "deactivate_course" : "activate_course";
        await api(`/api/courses/admin/${endpoint}/${button.dataset.courseId}`, {
          method: "PATCH",
        });
        toast(active ? "تم إيقاف الكورس." : "تم تفعيل الكورس.");
        await render();
        break;
      }

      case "archive-lesson":
        if (!window.confirm("أرشفة الدرس؟ لن يظهر للمشتركين الجدد.")) break;
        await api(`/api/lessons/archive_lesson/${button.dataset.lessonId}`, {
          method: "PATCH",
        });
        toast("تمت أرشفة الدرس.");
        go(`/teacher/courses/${button.dataset.courseId}/lessons`);
        break;

      case "restore-lesson":
        await api(`/api/lessons/restore_lesson/${button.dataset.lessonId}`, {
          method: "PATCH",
        });
        toast("تمت استعادة الدرس.");
        go(`/teacher/courses/${button.dataset.courseId}/lessons`);
        break;

      case "health-check": {
        const data = await api("/api/health");
        toast(`الخادم يعمل — ${data.status}`);
        break;
      }

      default:
        break;
    }
  } catch (error) {
    toast(error.message || "تعذر تنفيذ الإجراء", "error");
  } finally {
    button.disabled = false;
  }
}

function showFormError(form, message) {
  const node = form.querySelector("[data-form-error]");
  if (node) {
    node.innerHTML = `<div class="form-error">${e(message)}</div>`;
  } else {
    toast(message, "error");
  }
}

// ======================================================
// Bunny Stream Upload
// ======================================================

function format_video_file_size(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unit_index = 0;
  while (value >= 1024 && unit_index < units.length - 1) {
    value /= 1024;
    unit_index += 1;
  }
  return `${value.toFixed(value >= 10 || unit_index === 0 ? 0 : 1)} ${units[unit_index]}`;
}

function get_video_file_mime(file) {
  if (file.type && file.type.startsWith("video/")) return file.type;
  const extension = String(file.name || "")
    .split(".")
    .pop()
    .toLowerCase();
  const mime_by_extension = {
    mp4: "video/mp4",
    m4v: "video/x-m4v",
    mov: "video/quicktime",
    webm: "video/webm",
    mkv: "video/x-matroska",
    avi: "video/x-msvideo",
    mpg: "video/mpeg",
    mpeg: "video/mpeg",
  };
  return mime_by_extension[extension] || "application/octet-stream";
}

function set_video_upload_progress(
  form,
  message,
  percentage = null,
  detail = "",
) {
  const container = form.querySelector("[data-video-upload-status]");
  const message_node = form.querySelector("[data-video-upload-message]");
  const detail_node = form.querySelector("[data-video-upload-detail]");
  const progress_node = form.querySelector("[data-video-upload-progress]");

  if (container) container.hidden = false;
  if (message_node) message_node.textContent = message;
  if (detail_node) detail_node.textContent = detail;
  if (progress_node && percentage !== null) {
    progress_node.value = Math.max(0, Math.min(100, percentage));
  }
}

function upload_video_to_bunny(file, upload_session, form) {
  if (!window.tus || typeof window.tus.Upload !== "function") {
    return Promise.reject(
      new Error("مكتبة الرفع غير متاحة. حدّث الصفحة وتأكد من اتصال الإنترنت."),
    );
  }

  return new Promise((resolve, reject) => {
    const upload = new window.tus.Upload(file, {
      endpoint: upload_session.upload_endpoint,
      retryDelays: [0, 3000, 5000, 10000, 20000, 60000, 60000],
      chunkSize: 5 * 1024 * 1024,
      storeFingerprintForResuming: true,
      removeFingerprintOnSuccess: true,
      fingerprint: (selected_file) =>
        Promise.resolve(
          [
            "eduai-bunny-stream",
            upload_session.video_id,
            selected_file.name,
            selected_file.size,
            selected_file.lastModified,
          ].join("-"),
        ),
      headers: {
        AuthorizationSignature: upload_session.signature,
        AuthorizationExpire: String(upload_session.expiration_time),
        VideoId: upload_session.video_id,
        LibraryId: String(upload_session.library_id),
      },
      metadata: {
        filetype: get_video_file_mime(file),
        title: upload_session.title || file.name,
      },
      onError(error) {
        reject(
          new Error(
            `فشل رفع الفيديو: ${error.message || "تعذر الاتصال بمزود الفيديو"}`,
          ),
        );
      },
      onProgress(bytes_uploaded, bytes_total) {
        const percentage =
          bytes_total > 0
            ? Math.round((bytes_uploaded / bytes_total) * 100)
            : 0;
        set_video_upload_progress(
          form,
          `جارٍ رفع الفيديو: ${percentage}%`,
          percentage,
          `${format_video_file_size(bytes_uploaded)} من ${format_video_file_size(bytes_total)}`,
        );
      },
      onSuccess() {
        set_video_upload_progress(
          form,
          "اكتمل نقل الفيديو إلى Bunny. جارٍ التحقق وحفظ الدرس...",
          100,
          format_video_file_size(file.size),
        );
        resolve();
      },
    });

    upload
      .findPreviousUploads()
      .then((previous_uploads) => {
        if (previous_uploads.length > 0)
          upload.resumeFromPreviousUpload(previous_uploads[0]);
        upload.start();
      })
      .catch(reject);
  });
}

async function create_lesson_after_bunny_upload(form, form_data) {
  const file_input = form.querySelector('[name="video_file"]');
  const file = file_input?.files?.[0] || null;
  const title = String(form_data.get("title") || "").trim();
  const course_id = form.dataset.courseId;

  let video_id = form.dataset.uploadedVideoId || "";
  let upload_session = form._bunnyUploadSession || null;
  const selected_file_key = file
    ? `${file.name}|${file.size}|${file.lastModified}`
    : "";

  if (!video_id) {
    if (!file || file.size <= 0)
      throw new Error("اختر ملف فيديو صالحًا قبل إضافة الدرس.");

    const supported_extension = /\.(mp4|mov|mkv|webm|avi|mpeg|mpg|m4v)$/i.test(
      file.name,
    );
    if (!String(file.type || "").startsWith("video/") && !supported_extension) {
      throw new Error("الملف المحدد ليس صيغة فيديو مدعومة.");
    }

    if (
      upload_session &&
      form._bunnyFileKey &&
      form._bunnyFileKey !== selected_file_key
    ) {
      throw new Error(
        "تم تجهيز جلسة للملف السابق. أعد تحميل الصفحة إذا أردت اختيار فيديو مختلفًا.",
      );
    }

    if (!upload_session) {
      set_video_upload_progress(form, "جارٍ تجهيز مساحة رفع آمنة...", 0);
      upload_session = await api("/api/videos/create_upload", {
        method: "POST",
        body: { course_id, title: title || file.name },
      });
      form._bunnyUploadSession = upload_session;
      form._bunnyFileKey = selected_file_key;
    }

    if (
      !upload_session?.video_id ||
      !upload_session?.signature ||
      !upload_session?.expiration_time
    ) {
      throw new Error("لم يستطع السيرفر تجهيز جلسة رفع صالحة من Bunny.");
    }

    if (
      Number(upload_session.expiration_time) <=
      Math.floor(Date.now() / 1000) + 60
    ) {
      form._bunnyUploadSession = null;
      throw new Error(
        "انتهت صلاحية جلسة الرفع. أعد إرسال النموذج لتجهيز جلسة جديدة.",
      );
    }

    await upload_video_to_bunny(file, upload_session, form);
    video_id = upload_session.video_id;
    form.dataset.uploadedVideoId = video_id;
    form.dataset.uploadedFileName = file.name;
    if (file_input) file_input.disabled = true;
  } else {
    set_video_upload_progress(
      form,
      "تم رفع الفيديو بالفعل. جارٍ إعادة محاولة حفظ الدرس دون رفع الملف مرة أخرى...",
      100,
      form.dataset.uploadedFileName || "",
    );
  }

  const lesson_body = {
    course_id,
    title,
    description: String(form_data.get("description") || "").trim(),
    order: Number(form_data.get("order")),
    video_provider: "bunny_stream",
    video_asset_id: video_id,
  };

  for (let attempt = 0; attempt < 8; attempt += 1) {
    try {
      return await api("/api/lessons/create_lesson", {
        method: "POST",
        body: lesson_body,
      });
    } catch (error) {
      const upload_not_visible =
        error.status === 409 &&
        String(error.message || "").includes(
          "Bunny Stream has not confirmed the complete video file yet",
        );
      if (!upload_not_visible || attempt === 7) throw error;
      set_video_upload_progress(
        form,
        "Bunny استقبل الفيديو. جارٍ انتظار تأكيد اكتمال الرفع...",
        100,
        `محاولة التحقق ${attempt + 2} من 8`,
      );
      await new Promise((resolve) => window.setTimeout(resolve, 2000));
    }
  }

  throw new Error("تعذر تأكيد الفيديو من Bunny. حاول مرة أخرى.");
}

// ======================================================
// Form Submission
// ======================================================

async function handleFormSubmit(form) {
  const formType = form.dataset.form;
  const formData = new FormData(form);

  if (formType === "global-search" || formType === "catalog-search") {
    const q = String(formData.get("q") || "").trim();
    go(q ? `/catalog?q=${encodeURIComponent(q)}` : "/catalog");
    return;
  }

  if (formType === "browse-search") {
    const q = String(formData.get("q") || "").trim();
    go(
      `/browse?${qs({ class_id: form.dataset.classId, subject_id: form.dataset.subjectId, q })}`,
    );
    return;
  }

  if (formType === "teachers-search") {
    const q = String(formData.get("q") || "").trim();
    go(q ? `/teachers?q=${encodeURIComponent(q)}` : "/teachers");
    return;
  }

  if (formType === "contact-form") {
    toast(
      "نموذج التواصل غير متصل بخدمة إرسال حاليًا؛ لم يتم إرسال رسالتك.",
      "error",
    );
    return;
  }

  const submitButton = form.querySelector('[type="submit"]');
  if (submitButton) {
    submitButton.dataset.originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "جاري الحفظ...";
  }

  try {
    switch (formType) {
      case "login": {
        const user = await api("/api/users/login", {
          method: "POST",
          retryAuth: false,
          body: {
            email: formData.get("email"),
            password: formData.get("password"),
          },
        });
        state.user = user;
        toast("أهلاً بيك، تم تسجيل الدخول.");
        const next = form.dataset.next || roleHome(user.role);
        go(next.startsWith("/") ? next : roleHome(user.role));
        break;
      }

      case "register": {
        const role = formData.get("role") === "teacher" ? "teacher" : "student";
        const user = await api(`/api/users/register_${role}`, {
          method: "POST",
          retryAuth: false,
          body: {
            name: formData.get("name"),
            email: formData.get("email"),
            password: formData.get("password"),
          },
        });
        state.user = user;
        toast(
          role === "teacher"
            ? "تم إنشاء الحساب. طلبك قيد مراجعة الإدارة."
            : "تم إنشاء حسابك بنجاح.",
        );
        go(role === "teacher" ? "/teacher" : form.dataset.next || "/student");
        break;
      }

      case "profile": {
        const user = await api("/api/users/me", {
          method: "PATCH",
          body: { name: formData.get("name") },
        });
        state.user = user;
        toast("تم تحديث بيانات الحساب.");
        await render();
        break;
      }

      case "create-course": {
        const body = {
          title: formData.get("title").trim(),
          description: formData.get("description").trim(),
          class_id: formData.get("class_id"),
          subject_id: formData.get("subject_id"),
          term: formData.get("term").trim() || null,
          academic_year: formData.get("academic_year").trim() || null,
          price: Number(formData.get("price")),
          access_duration_days: formData.get("access_duration_days")?.trim()
            ? Number(formData.get("access_duration_days"))
            : null,
        };
        const course = await api("/api/courses/create_course", {
          method: "POST",
          body,
        });
        toast("تم إنشاء الكورس. أضف الدروس الآن.");
        go(`/teacher/courses/${course._id}/lessons`);
        break;
      }

      case "update-course": {
        const body = {
          title: formData.get("title").trim(),
          description: formData.get("description").trim(),
          class_id: formData.get("class_id"),
          subject_id: formData.get("subject_id"),
          term: formData.get("term").trim() || null,
          academic_year: formData.get("academic_year").trim() || null,
          price: Number(formData.get("price")),
          access_duration_days: formData.get("access_duration_days")?.trim()
            ? Number(formData.get("access_duration_days"))
            : null,
        };
        const courseId = form.dataset.courseId;
        await api(`/api/courses/update_course/${courseId}`, {
          method: "PATCH",
          body,
        });
        toast("تم تحديث بيانات الكورس.");
        go(`/teacher/courses/${courseId}/lessons`);
        break;
      }

      case "create-lesson":
        await create_lesson_after_bunny_upload(form, formData);
        toast(
          "تم رفع الفيديو وإضافة الدرس بنجاح. قد يستغرق تجهيز جودة التشغيل بعض الوقت.",
        );
        go(`/teacher/courses/${form.dataset.courseId}/lessons`);
        break;

      case "update-lesson": {
        const lessonId = form.dataset.lessonId;
        const courseId = form.dataset.courseId;
        await api(`/api/lessons/update_lesson/${lessonId}`, {
          method: "PATCH",
          body: {
            title: formData.get("title").trim(),
            description: formData.get("description").trim(),
          },
        });
        const order = Number(formData.get("order"));
        if (Number.isSafeInteger(order) && order > 0) {
          await api(`/api/lessons/update_lesson_order/${lessonId}`, {
            method: "PATCH",
            body: { order },
          });
        }
        toast("تم تحديث بيانات الدرس.");
        go(`/teacher/courses/${courseId}/lessons`);
        break;
      }

      case "submit-exam": {
        const answers = [];
        Array.from(form.querySelectorAll("[data-question-id]")).forEach(
          (questionCard) => {
            const questionId = questionCard.dataset.questionId;
            const selected = questionCard.querySelector(
              `input[name="answer_${questionId}"]:checked`,
            );
            if (!selected) return;
            answers.push({
              question_id: questionId,
              answer:
                questionCard.dataset.questionType === "multiple_choice"
                  ? Number(selected.value)
                  : selected.value === "true",
            });
          },
        );

        form.dataset.submitting = "true";
        clearExamCountdown();

        const result = await api(
          `/api/exams/submit_exam/${encodeURIComponent(form.dataset.attemptId)}`,
          {
            method: "POST",
            body: { answers },
          },
        );

        const exam = {
          _id: form.dataset.examId,
          title: form.dataset.examTitle || "الاختبار",
          course: form.dataset.courseId,
          lesson: form.dataset.lessonId,
          questions: Array(Number(form.dataset.questionCount || 0)).fill(null),
        };

        clearStudentExamAnswers(form.dataset.attemptId);
        toast("تم تسليم الاختبار وحفظ درجتك.");
        renderStudentExamResult(result, exam);
        break;
      }

      case "create-exam": {
        const questionCards = Array.from(
          form.querySelectorAll("[data-exam-question-card]"),
        );
        const questions = questionCards.map((card, index) => {
          const type = card.querySelector("[data-exam-question-type]")?.value;
          const question = {
            type,
            question_text: String(
              card.querySelector("[data-exam-question-text]")?.value || "",
            ).trim(),
            points: Number(
              card.querySelector("[data-exam-question-points]")?.value,
            ),
          };

          if (type === "multiple_choice") {
            question.options = Array.from(
              card.querySelectorAll("[data-exam-option-input]"),
            ).map((input) => input.value.trim());
            question.correct_answer = Number(
              card.querySelector("[data-exam-correct-option]")?.value,
            );
          } else if (type === "true_false") {
            question.correct_answer =
              card.querySelector("[data-exam-true-false-answer]")?.value ===
              "true";
          }

          if (!question.question_text || question.question_text.length < 5) {
            throw new Error(
              `نص السؤال رقم ${index + 1} يجب ألا يقل عن 5 أحرف.`,
            );
          }
          if (
            !Number.isSafeInteger(question.points) ||
            question.points < 1 ||
            question.points > 100
          ) {
            throw new Error(
              `درجة السؤال رقم ${index + 1} يجب أن تكون رقمًا صحيحًا من 1 إلى 100.`,
            );
          }
          if (type === "multiple_choice") {
            if (
              question.options.length < 2 ||
              question.options.length > 6 ||
              question.options.some((option) => !option || option.length > 300)
            ) {
              throw new Error(
                `أدخل من اختيارين إلى 6 اختيارات مكتملة للسؤال رقم ${index + 1}.`,
              );
            }
            if (
              new Set(
                question.options.map((option) => option.toLocaleLowerCase()),
              ).size !== question.options.length
            ) {
              throw new Error(`يوجد اختيار مكرر في السؤال رقم ${index + 1}.`);
            }
            if (
              !Number.isSafeInteger(question.correct_answer) ||
              question.correct_answer < 0 ||
              question.correct_answer >= question.options.length
            ) {
              throw new Error(`حدد الإجابة الصحيحة للسؤال رقم ${index + 1}.`);
            }
          } else if (type === "true_false") {
            const answer = card.querySelector(
              "[data-exam-true-false-answer]",
            )?.value;
            if (!["true", "false"].includes(answer)) {
              throw new Error(`حدد الإجابة الصحيحة للسؤال رقم ${index + 1}.`);
            }
          } else {
            throw new Error(`نوع السؤال رقم ${index + 1} غير صحيح.`);
          }

          return question;
        });

        if (!questions.length || questions.length > 100) {
          throw new Error(
            "يجب أن يحتوي الاختبار على سؤال واحد على الأقل وبحد أقصى 100 سؤال.",
          );
        }

        const durationMinutes = Number(formData.get("duration_minutes"));
        if (
          !Number.isSafeInteger(durationMinutes) ||
          durationMinutes < 1 ||
          durationMinutes > 180
        ) {
          throw new Error(
            "مدة الاختبار يجب أن تكون رقمًا صحيحًا من 1 إلى 180 دقيقة.",
          );
        }

        await api("/api/exams/create_exam", {
          method: "POST",
          body: {
            lesson_id: form.dataset.lessonId,
            title: String(formData.get("title") || "").trim(),
            description: String(formData.get("description") || "").trim(),
            duration_minutes: durationMinutes,
            questions,
          },
        });

        toast("تم إنشاء الاختبار بنجاح.");
        go(`/teacher/courses/${form.dataset.courseId}/lessons`);
        break;
      }

      case "admin-exam-filters": {
        go(
          `/admin/exams?${qs({
            course_id: String(formData.get("course_id") || ""),
            is_published: String(formData.get("is_published") || ""),
            page: 1,
          })}`,
        );
        break;
      }

      case "create-class": {
        const subjects = String(formData.get("subjects") || "")
          .split(/\r?\n/)
          .map((item) => item.trim())
          .filter(Boolean)
          .map((name) => ({ name }));

        if (subjects.length > 20) {
          throw new Error("لا يمكن إضافة أكثر من 20 تخصصًا للمسار.");
        }

        await api("/api/classes/create_class", {
          method: "POST",
          body: {
            name: formData.get("name").trim(),
            education_stage: formData.get("education_stage"),
            subjects,
          },
        });

        toast("تم إنشاء المسار التدريبي.");
        state.classCache = [];
        await render();
        break;
      }

      case "admin-update-course": {
        const courseId = form.dataset.courseId;
        await api(`/api/courses/update_course/${courseId}`, {
          method: "PATCH",
          body: {
            title: formData.get("title").trim(),
            description: formData.get("description").trim(),
            class_id: formData.get("class_id"),
            subject_id: formData.get("subject_id"),
            price: Number(formData.get("price")),
            term: formData.get("term").trim() || null,
            academic_year: formData.get("academic_year").trim() || null,
            access_duration_days: formData.get("access_duration_days")?.trim()
              ? Number(formData.get("access_duration_days"))
              : null,
          },
        });
        toast("تم تحديث بيانات الكورس.");
        go("/admin/courses");
        break;
      }

      default:
        break;
    }
  } catch (error) {
    showFormError(form, error.message || "تعذر حفظ البيانات.");
    if (formType === "submit-exam") {
      form.dataset.submitting = "false";
      if (form.dataset.autoSubmitted !== "true" && form.dataset.expiresAt) {
        startExamCountdown(form.dataset.expiresAt);
      }
    }
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent =
        submitButton.dataset.originalText || "حاول مرة أخرى";
    }
  }
}

// ======================================================
// Global Events
// ======================================================

document.addEventListener("click", (event) => {
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  event.preventDefault();

  if (
    [
      "add-exam-question",
      "remove-exam-question",
      "add-exam-option",
      "remove-exam-option",
    ].includes(actionButton.dataset.action)
  ) {
    handleExamBuilderAction(actionButton);
    return;
  }

  actionClick(actionButton);
});

document.addEventListener("submit", (event) => {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  handleFormSubmit(form);
});

document.addEventListener("change", (event) => {
  if (event.target.matches(".student-exam-choice input")) {
    const form = event.target.closest('form[data-form="submit-exam"]');
    if (form) saveStudentExamAnswers(form);
  }
  if (event.target.matches("[data-exam-question-type]")) {
    const card = event.target.closest("[data-exam-question-card]");
    if (card) syncExamQuestionCard(card);
  }
  if (event.target.id === "course-class") {
    const subject = document.getElementById("course-subject");
    if (subject)
      subject.innerHTML = subjectOptions(state.classCache, event.target.value);
  }
});

// ======================================================
// Router
// ======================================================

function pageNotFound() {
  shell(`
      <section class="section">
        <div class="container">
          ${emptyState(
            "الصفحة غير موجودة",
            "الرابط اللي فتحته مش موجود أو اتنقل.",
            `<a class="btn btn-primary mt-16" href="#/">العودة للرئيسية</a>`,
          )}
        </div>
      </section>
    `);
}

async function render() {
  clearExamCountdown();

  if (!state.booted) {
    loadingPage();
    return;
  }

  const { path, query } = getPathAndQuery();

  if (isPaymentResultPath() || path === "/payment-result") {
    await renderPaymentResult();
    return;
  }

  if (path === "/") return renderHome();
  if (path === "/catalog") return renderCatalog(query);
  if (path === "/browse") return renderBrowse(query);
  if (path === "/tracks") return renderTracks();

  const trackMatch = path.match(/^\/track\/([a-z-]+)$/);
  if (trackMatch) return renderTrack(trackMatch[1], query);
  if (path === "/teachers") return renderTeachers(query);

  if (path === "/teacher-courses-list") {
    const lastTeacherId =
      sessionStorage.getItem("eduai_last_teacher_profile_id") || "";
    if (/^[a-f\d]{24}$/i.test(lastTeacherId)) {
      await renderTeacherProfile(lastTeacherId, new URLSearchParams());
      window.requestAnimationFrame(() => {
        const section = document.getElementById("teacher-courses-list");
        section?.scrollIntoView({ behavior: "smooth", block: "start" });
        section?.setAttribute("tabindex", "-1");
        section?.focus({ preventScroll: true });
      });
      return;
    }
    toast("افتح ملف المدرب أولًا لعرض كورساته.", "error");
    return renderTeachers(query);
  }

  if (path === "/about") return renderAbout();
  if (path === "/contact") return renderContact();
  if (path === "/login") return renderAuth("login", query);
  if (path === "/register") return renderAuth("register", query);
  if (path === "/profile") return renderProfile();
  if (path === "/student") return renderStudentHome();
  if (path === "/student/courses") return renderStudentCourses();
  if (path === "/student/payments") return renderStudentPayments(query);
  if (path === "/teacher") return renderTeacherHome();
  if (path === "/teacher/courses") return renderTeacherCourses(query);
  if (path === "/teacher/exams") return renderTeacherExams(query);
  if (path === "/teacher/courses/new") return renderCourseForm();
  if (path === "/admin") return renderAdminHome();
  if (path === "/admin/users") return renderAdminUsers(query);
  if (path === "/admin/catalog") return renderAdminCatalog();
  if (path === "/admin/courses") return renderAdminCourses(query);
  if (path === "/admin/exams") return renderAdminExams(query);

  let match = path.match(/^\/student\/exams\/([a-f\d]{24})$/i);
  if (match) return renderStudentExam(match[1]);

  match = path.match(/^\/teacher\/exams\/([a-f\d]{24})\/results$/i);
  if (match) return renderExamResults(match[1], query);

  match = path.match(/^\/teacher\/attempts\/([a-f\d]{24})$/i);
  if (match) return renderStudentAttempt(match[1]);

  match = path.match(/^\/teacher\/exams\/([a-f\d]{24})$/i);
  if (match) return renderExamDetails(match[1]);

  match = path.match(/^\/admin\/exams\/([a-f\d]{24})$/i);
  if (match) return renderExamDetails(match[1]);

  match = path.match(/^\/teacher-profile\/([a-f\d]{24})$/i);
  if (match) return renderTeacherProfile(match[1], query);

  match = path.match(/^\/course\/([a-f\d]{24})$/i);
  if (match) return renderCourseDetail(match[1]);

  match = path.match(/^\/learn\/([a-f\d]{24})$/i);
  if (match) return renderLearningRoom(match[1], query);

  match = path.match(/^\/teacher\/courses\/([a-f\d]{24})\/lessons$/i);
  if (match) return renderTeacherLessons(match[1]);

  match = path.match(/^\/teacher\/courses\/([a-f\d]{24})\/lessons\/new$/i);
  if (match) return renderLessonForm(match[1]);

  match = path.match(/^\/teacher\/courses\/([a-f\d]{24})\/edit$/i);
  if (match) return renderCourseForm(match[1]);

  match = path.match(/^\/teacher\/lessons\/([a-f\d]{24})\/exam\/new$/i);
  if (match) return renderExamForm(match[1]);

  match = path.match(/^\/teacher\/lessons\/([a-f\d]{24})\/edit$/i);
  if (match) return renderLessonEdit(match[1]);

  match = path.match(/^\/admin\/courses\/([a-f\d]{24})\/edit$/i);
  if (match) return renderAdminCourseEdit(match[1]);

  return pageNotFound();
}

// ======================================================
// Application Boot
// ======================================================

async function boot() {
  const initialRoute = getPathAndQuery();

  if (isPaymentResultPath() || initialRoute.path === "/payment-result") {
    const requestedReturnRoute = window.location.hash.startsWith("#/")
      ? window.location.hash.slice(1)
      : null;

    state.paymentReturnTarget = requestedReturnRoute === "/" ? "/" : null;
    state.paymentReturnMerchantOrderId = cleanPaymentReturnUrl();
  }

  try {
    state.user = await api("/api/users/me");
  } catch (error) {
    if (error.status !== 401 && error.status !== 403) {
      console.warn("Could not load current user", error);
    }
    state.user = null;
  }

  state.booted = true;

  window.addEventListener("hashchange", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  });

  await render();
}

boot();
