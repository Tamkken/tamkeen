
const APP_BASE_PATH = "/tamkeen/";

function getAppBasePath() {
    const pathname = window.location.pathname;

    // الموقع منشور داخل مجلد /tamkeen.
    if (
        pathname === "/tamkeen" ||
        pathname.startsWith("/tamkeen/")
    ) {
        return APP_BASE_PATH;
    }

    // دعم التشغيل المحلي من جذر الموقع أيضًا.
    return "/";
}

export function escapeHtml(value = "") {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

export function assetPath(relativePath) {
    const cleanPath = String(relativePath || "").replace(/^\/+/, "");
    const basePath = getAppBasePath();

    return `${basePath}assets/images/${cleanPath}`;
}

export function money(value) {
    const amount = Number(value);

    if (!Number.isFinite(amount)) return "—";

    return new Intl.NumberFormat("ar-EG", {
        maximumFractionDigits: 0
    }).format(amount) + " ج.م";
}

export function date(value) {
    if (!value) return "—";

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) return "—";

    return new Intl.DateTimeFormat("ar-EG", {
        year: "numeric",
        month: "short",
        day: "numeric"
    }).format(parsed);
}

export function initials(name = "تمكين") {
    return String(name)
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0] || "")
        .join("")
        .toUpperCase();
}

export function statusLabel(status) {
    const labels = {
        active: "نشط",
        suspended: "موقوف",
        pending: "قيد المراجعة",
        approved: "معتمد",
        rejected: "مرفوض",
        not_required: "—",
        succeeded: "ناجحة",
        failed: "مرفوضة",
        expired: "منتهية",
        refunded: "تم الاسترداد",
        primary: "المرحلة الابتدائية",
        preparatory: "المرحلة الإعدادية",
        secondary: "المرحلة الثانوية"
    };

    return labels[status] || status || "—";
}

export function statusClass(status) {
    if (
        ["active", "approved", "succeeded"].includes(status)
    ) {
        return "success";
    }

    if (["pending"].includes(status)) {
        return "warning";
    }

    if (
        ["failed", "expired", "rejected", "suspended"].includes(status)
    ) {
        return "danger";
    }

    return "muted";
}

export function qs(params) {
    const search = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (
            value !== undefined &&
            value !== null &&
            value !== ""
        ) {
            search.set(key, value);
        }
    });

    return search.toString();
}

export function routePath() {
    const raw = window.location.hash.replace(/^#/, "") || "/";

    return raw.startsWith("/")
        ? raw
        : `/${raw}`;
}

export function getPathAndQuery() {
    const raw = routePath();
    const queryIndex = raw.indexOf("?");

    return {
        path: queryIndex >= 0
            ? raw.slice(0, queryIndex)
            : raw,

        query: new URLSearchParams(
            queryIndex >= 0
                ? raw.slice(queryIndex + 1)
                : ""
        )
    };
}

export function statusBadge(status) {
    return `
      <span class="badge badge-${statusClass(status)}">
        ${escapeHtml(statusLabel(status))}
      </span>
    `;
}

export function emptyState(title, description, action = "") {
    return `
      <div class="empty-state">
        <div class="empty-icon">✦</div>
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(description)}</p>
        ${action}
      </div>
    `;
}

export function logoImg(className = "brand-logo-img") {
    return `
      <img
        src="${assetPath("logo.png")}"
        alt="تمكين"
        class="${className}"
      />
    `;
}

export function heroIllustrationImg() {
    return `
      <img
        src="${assetPath("hero-student.jpg")}"
        alt="طالب يدرس على منصة تمكين"
        class="hero-illustration-img"
      />
    `;
}

export function booksStackImg() {
    return `
      <img
        src="${assetPath("books-cap.jpg")}"
        alt="كتب وقبعة تخرج"
        class="books-stack-img"
      />
    `;
}

export function courseCoverImage(subjectName = "") {
    const name = String(subjectName);

    if (/رياض|حساب|هندس|جبر|math/i.test(name)) {
        return assetPath("course-math.jpg");
    }

    if (/علوم|كيمياء|فيزياء|أحياء|science|chem|phys|bio/i.test(name)) {
        return assetPath("course-science.jpg");
    }

    return assetPath("course-arabic.jpg");
}

export function teacherPhotoUrl(name = "", id = "") {
    const clean = String(name);

    if (
        /سارة|فاطمة|مريم|إيمان|ايمان|نور|هبة|دينا|أمل|امل|أسماء|اسماء|ياسمين|سلمى|آية|ايه|منى|نهى|رشا|غادة|شيماء|زينب|هدى/i.test(clean)
    ) {
        return assetPath("teacher-female-1.jpg");
    }

    const seed = String(id || clean)
        .split("")
        .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

    return seed % 2 === 0
        ? assetPath("teacher-male-1.jpg")
        : assetPath("teacher-male-2.jpg");
}

export function stageIconSvg(stage) {
    if (stage === "primary") {
        return `
          <svg
            viewBox="0 0 64 64"
            width="46"
            height="46"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="14"
              y="18"
              width="36"
              height="32"
              rx="8"
              fill="#EFF6FF"
              stroke="#132A4A"
              stroke-width="2.5"
            />

            <path
              d="M22 18V14C22 10.686 24.686 8 28 8H36C39.314 8 42 10.686 42 14V18"
              stroke="#F5821F"
              stroke-width="2.5"
            />

            <rect
              x="22"
              y="28"
              width="20"
              height="10"
              rx="3"
              fill="#F5821F"
            />
          </svg>
        `;
    }

    if (stage === "preparatory") {
        return `
          <svg
            viewBox="0 0 64 64"
            width="46"
            height="46"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 16H29C30.657 16 32 17.343 32 19V48C32 46.343 30.657 45 29 45H12V16Z"
              fill="#EFF6FF"
              stroke="#132A4A"
              stroke-width="2.5"
            />

            <path
              d="M52 16H35C33.343 16 32 17.343 32 19V48C32 46.343 33.343 45 35 45H52V16Z"
              fill="#FFF4EB"
              stroke="#132A4A"
              stroke-width="2.5"
            />

            <path
              d="M38 26H46M38 33H46M18 26H26M18 33H26"
              stroke="#F5821F"
              stroke-width="2.5"
              stroke-linecap="round"
            />
          </svg>
        `;
    }

    return `
      <svg
        viewBox="0 0 64 64"
        width="46"
        height="46"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M32 12L8 23L32 34L56 23L32 12Z"
          fill="#132A4A"
        />

        <path
          d="M16 28V42C16 42 23 48 32 48C41 48 48 42 48 42V28L32 35.5L16 28Z"
          fill="#EFF6FF"
          stroke="#132A4A"
          stroke-width="2.5"
        />

        <path
          d="M52 25V41"
          stroke="#F5821F"
          stroke-width="3"
          stroke-linecap="round"
        />

        <circle
          cx="52"
          cy="43"
          r="3.5"
          fill="#F5821F"
        />
      </svg>
    `;
}

export function courseCard(course, options = {}) {
    const courseId = course?._id;
    const teacher = course?.teacher?.name || "مدرس معتمد";
    const teacherId = course?.teacher?._id || "";
    const subject = course?.subject?.name || "مادة دراسية";
    const className = course?.class?.name || "";
    const stage = statusLabel(course?.class?.education_stage);
    const badgeLabel = options.badgeText || className || stage;

    const buttonClass = options.darkButton
        ? "btn btn-navy btn-rect btn-block"
        : "btn btn-outline-orange btn-rect btn-block";

    const buttonText = options.owned
        ? "متابعة التعلّم ←"
        : "عرض الكورس ←";

    const targetHref = options.owned
        ? `#/learn/${escapeHtml(courseId)}`
        : `#/course/${escapeHtml(courseId)}`;

    return `
      <article class="course-card">

        <a class="course-cover" href="${targetHref}">

          ${
              badgeLabel
                  ? `<span class="course-stage-pill">${escapeHtml(badgeLabel)}</span>`
                  : ""
          }

          <img
            src="${courseCoverImage(subject)}"
            alt="${escapeHtml(course?.title || subject)}"
            class="course-cover-img"
            loading="lazy"
          />

        </a>

        <div class="course-card-body">

          <a href="${targetHref}" class="course-title">
            ${escapeHtml(course?.title || "كورس بدون عنوان")}
          </a>

          <div class="course-teacher-line">

            <img
              src="${teacherPhotoUrl(teacher, teacherId)}"
              alt="${escapeHtml(teacher)}"
              class="avatar-photo"
              loading="lazy"
            />

            <span>${escapeHtml(teacher)}</span>

          </div>

          <div class="course-meta-row">

            <span class="course-subject-tag">
              ${escapeHtml(subject)}
            </span>

            <span class="course-price">
              ${money(course?.price)}
            </span>

          </div>

          <a class="${buttonClass}" href="${targetHref}">
            ${buttonText}
          </a>

        </div>

      </article>
    `;
}

export function teacherCard(teacher, options = {}) {
    const teacherId = teacher?._id || "";
    const name = teacher?.name || "مدرس معتمد";

    const subjectName =
        options.subjectName ||
        teacher?.subjectName ||
        "مدرس معتمد";

    const profileHref =
        `#/teacher-profile/${escapeHtml(teacherId)}`;

    return `
      <article class="teacher-card-tamkeen">

        <div class="teacher-card-banner">

          <span class="subject-badge">
            ${escapeHtml(subjectName)}
          </span>

          <img
            src="${teacherPhotoUrl(name, teacherId)}"
            alt="${escapeHtml(name)}"
            class="teacher-banner-img"
            loading="lazy"
          />

        </div>

        <div class="teacher-card-body">

          <h3>${escapeHtml(name)}</h3>

          <div class="teacher-card-meta">

            <span>${escapeHtml(subjectName)}</span>

            ${
                teacher?.coursesCount
                    ? `<span>· ${teacher.coursesCount} كورس</span>`
                    : ""
            }

          </div>

          <a
            class="btn btn-primary btn-rect btn-block"
            style="margin-top:auto"
            href="${profileHref}"
          >
            عرض المدرس
          </a>

        </div>

      </article>
    `;
}

export function pagination(data, currentPath, pageParam = "page") {
    const meta = data?.pagination;

    if (!meta || meta.total_pages <= 1) {
        return "";
    }

    const current = Number(meta.current_page || 1);
    const total = Number(meta.total_pages || 1);

    const buttons = [];

    if (current > 1) {
        buttons.push(`
          <a
            class="btn btn-soft btn-sm"
            href="#${withPage(currentPath, current - 1, pageParam)}"
          >السابق</a>
        `);
    }

    buttons.push(`
      <span class="pagination-label">
        صفحة ${current} من ${total}
      </span>
    `);

    if (current < total) {
        buttons.push(`
          <a
            class="btn btn-soft btn-sm"
            href="#${withPage(currentPath, current + 1, pageParam)}"
          >التالي</a>
        `);
    }

    return `
      <div class="pagination">
        ${buttons.join("")}
      </div>
    `;
}

function withPage(path, page, pageParam) {
    const [base, queryString = ""] = path.split("?");

    const params = new URLSearchParams(queryString);

    params.set(pageParam, String(page));

    return `${base}?${params.toString()}`;
}
