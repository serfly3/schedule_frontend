const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://192.168.0.22:5000/api";

const LETTER_MAP = {
  A: "А",
  B: "Б",
  V: "В",
  G: "Г",
  K: "К",
  C: "К",
  D: "Д",
  E: "Е",
  F: "Ф",
};

class ApiService {
  static async fetchWithSession(url, options = {}) {
    try {
      const response = await fetch(url, {
        ...options,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          if (
            typeof window !== "undefined" &&
            window.location.pathname === "/"
          ) {
            window.location.href = "/login";
          }
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || "Требуется авторизация");
        }

        try {
          const errorData = await response.json();
          throw new Error(
            errorData.error || `HTTP error! status: ${response.status}`
          );
        } catch {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      }

      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        return await response.json();
      } else {
        return await response.text();
      }
    } catch (error) {
      console.error("❌ Ошибка запроса:", error);
      throw error;
    }
  }

  // =============================
  // SCHEDULE
  // =============================

  static async getClassSchedule(className) {
    const res = await this.fetchWithSession(
      `${API_BASE_URL}/schedule/current`
    );

    if (!res.success || !res.schedule?.data) {
      return { success: false, error: "Расписание не найдено" };
    }

    const normalized = normalizeClassName(className);

    const row = res.schedule.data.find(
      (r) => normalizeClassName(r.class) === normalized
    );

    if (!row) {
      return { success: false, error: "Класс не найден" };
    }

    return {
      success: true,
      className,
      schedule: normalizeScheduleFromExcel(row),
    };
  }

  // 🔥 ВАЖНО: ТЕПЕРЬ ИСПОЛЬЗУЕМ ПРАВИЛЬНЫЙ API
  static async getTeacherSchedule(teacherName) {
    const encoded = encodeURIComponent(teacherName);

    const res = await this.fetchWithSession(
      `${API_BASE_URL}/teachers/${encoded}`
    );

    if (!res.success || !res.schedule) {
      return { success: false, error: "Расписание не найдено" };
    }

    return {
      success: true,
      teacher: res.teacher,
      schedule: res.schedule,
    };
  }

  static async getAllSchedule() {
    return await this.fetchWithSession(`${API_BASE_URL}/schedule/current`);
  }

  // =============================
  // TEACHERS / CLASSES
  // =============================

  static async searchTeachers(query) {
    const res = await this.fetchWithSession(
      `${API_BASE_URL}/teachers/search?q=${encodeURIComponent(query)}`
    );
    return res;
  }

  static async getAllTeachers() {
    return await this.fetchWithSession(`${API_BASE_URL}/teachers/list`);
  }

  static async getLists() {
    const teachers = await this.getAllTeachers();
    const classes = await this.getClassesList();

    return {
      success: true,
      teachers: teachers.teachers,
      classes: classes.classes,
    };
  }

  static async getClassesList() {
    const res = await this.fetchWithSession(
      `${API_BASE_URL}/schedule/current`
    );

    if (!res.success || !res.schedule?.data) {
      return { success: true, classes: [] };
    }

    const unique = new Set();

    res.schedule.data.forEach((row) => {
      if (row.class && row.class !== "0") {
        unique.add(row.class.toString().trim());
      }
    });

    const classes = Array.from(unique).map((cls, i) => {
      const formatted = formatClassName(cls);
      return {
        name: formatted.compact,
        originalName: formatted.pretty,
        index: i + 1,
      };
    });

    return {
      success: true,
      classes,
    };
  }

  // =============================
  // FILE
  // =============================

  static async getFileInfo() {
    return await this.fetchWithSession(`${API_BASE_URL}/info`);
  }

  static async uploadFile(file) {
    try {
      const formData = new FormData();
      formData.append("excelFile", file);

      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        if (response.status === 401) {
          if (typeof window !== "undefined") {
            window.location.href = "/login";
          }
          throw new Error("Требуется авторизация");
        }

        try {
          const errorData = await response.json();
          throw new Error(
            errorData.error || `HTTP error! status: ${response.status}`
          );
        } catch {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      }

      return await response.json();
    } catch (error) {
      console.error("❌ Ошибка при загрузке файла:", error);
      throw error;
    }
  }

  // =============================
  // SYSTEM
  // =============================

  static async checkHealth() {
    return await this.fetchWithSession(`${API_BASE_URL}/health`);
  }

  static async getLastUpdate() {
    const data = await this.fetchWithSession(`${API_BASE_URL}/weeks`);

    if (!data.success || !data.weeks || !data.weeks.length) {
      return {
        success: true,
        exists: false,
      };
    }

    const current = data.weeks.find((w) => w.isCurrent) || data.weeks[0];

    return {
      success: true,
      exists: true,
      lastModified: current.uploadedAt || new Date().toISOString(),
      fileInfo: {
        fileSize: current.stats?.fileSize || 0,
      },
    };
  }

  // =============================
  // AUTH
  // =============================

  static async checkAuth() {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/check`, {
        credentials: "include",
      });

      if (!response.ok) {
        return {
          success: false,
          authenticated: false,
          error: `HTTP ${response.status}`,
        };
      }

      return await response.json();
    } catch (error) {
      console.error("❌ Ошибка проверки авторизации:", error);
      return {
        success: false,
        authenticated: false,
        error: error.message,
      };
    }
  }

  static async login(username, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || `Ошибка входа: ${response.status}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("❌ Ошибка при входе:", error);
      throw error;
    }
  }

  static async logout() {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      return await response.json();
    } catch (error) {
      console.error("❌ Ошибка при выходе:", error);
      throw error;
    }
  }
}

// =============================
// HELPERS
// =============================

function normalizeScheduleFromExcel(row) {
  const days = ["monday", "tuesday", "wednesday", "thursday", "friday"];
  const schedule = {};

  days.forEach((day) => {
    schedule[day] = [];

    for (let i = 1; i <= 12; i++) {
      const groupsKey = `${day}Lesson${i}groups`;
      const base = `${day}Lesson${i}`;

      // Новый формат с группами
      if (row[groupsKey] && Array.isArray(row[groupsKey])) {
        schedule[day].push({
          lessonNumber: i,
          groups: row[groupsKey],
        });
        continue;
      }

      // Старый формат (обратная совместимость)
      if (row[base] && row[base] !== "0") {
        schedule[day].push({
          lessonNumber: i,
          subject: row[base],
          teacher: row[`${base}teacher`],
          room: row[`${base}room`],
        });
      }
    }
  });

  return schedule;
}

function formatClassName(cls) {
  const str = cls.toString().trim();
  const num = str.match(/\d+/)?.[0] || "";
  const letterRaw = str.replace(/\d+/g, "").trim().toUpperCase();
  const cyr = LETTER_MAP[letterRaw] || letterRaw;

  return {
    compact: `${num}${letterRaw}`,
    pretty: `${num} ${cyr}`,
  };
}

function normalizeClassName(name) {
  return name.toString().replace(/\s+/g, "").toUpperCase();
}

export default ApiService;
