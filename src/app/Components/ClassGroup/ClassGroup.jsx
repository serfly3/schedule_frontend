"use client";
import Style from "./ClassGroup.module.css";
import ThemeContext from "@/context/ThemeContext";
import React, { useContext, useEffect, useState } from "react";
import Link from "next/link";
import ApiService from "../../../../services/api";

// Проверка: есть ли у класса хотя бы 1 реальный урок
const hasAnyLesson = (row) => {
  if (!row) return false;

  return Object.keys(row).some((key) => {
    const k = key.toLowerCase();

    if (k.includes("lesson") && k.includes("groups")) {
      const groups = row[key];

      if (Array.isArray(groups)) {
        return groups.some((g) => g.subject && g.subject !== "0");
      }
    }

    return false;
  });
};

const normalize = (str) => str?.toString().trim().replace(/\s+/g, "");

export const ClassGroup9 = ({ numb }) => {
  const { isDarkMode } = useContext(ThemeContext);
  const [classes, setClasses] = useState([]);
  const [activeSet, setActiveSet] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const data = await ApiService.getClassesList();
        if (data?.success && data.classes) {
          setClasses(data.classes);
        } else {
          setClasses([]);
        }
      } catch (e) {
        console.error("Ошибка загрузки классов:", e);
        setError(e.message);
      }
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const data = await ApiService.getAllSchedule();
        const rows = data?.schedule?.data;

        if (Array.isArray(rows)) {
          const set = new Set();

          rows.forEach((row) => {
            const cls = normalize(row.class);
            if (!cls) return;

            if (hasAnyLesson(row)) {
              set.add(cls);
            }
          });

          setActiveSet(set);
        }
      } catch (e) {
        console.warn("Не удалось получить расписание:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, []);

  const filteredClasses = classes.filter((classItem) => {
    if (!classItem?.originalName || !classItem?.name) return false;

    const original = classItem.originalName.toString().trim();
    const apiName = normalize(classItem.name);

    const startsWithNumber = original.startsWith(numb.toString());
    const hasSpace = original.length >= 2 && original[1] === " ";
    const isActive = activeSet.has(apiName);

    return startsWithNumber && hasSpace && isActive;
  });

  const getClassUrl = (classItem) => {
    if (!classItem?.name) return "";
    const classWithoutSpace = normalize(classItem.name);

    if (/^\d+$/.test(classWithoutSpace)) {
      return `/sorting/class/${classWithoutSpace}A`;
    }

    return `/sorting/class/${classWithoutSpace}`;
  };

  if (loading) {
    return (
      <p className={`${Style["elementn"]} ${isDarkMode ? Style["dark"] : ""}`}>
        Загрузка {numb} классов...
      </p>
    );
  }

  if (error) {
    const errorMessages = {
      "Failed to fetch": "Не удалось подключиться к серверу",
      "HTTP error! status: 404": "На сервере нет расписания ☹️",
    };

    return (
      <p className={`${Style["elementn"]} ${isDarkMode ? Style["dark"] : ""}`}>
        {errorMessages[error] || `Ошибка загрузки: ${error}`}
      </p>
    );
  }

  return (
    <div>
      {filteredClasses.length > 0 ? (
        <ul className={`${Style["ull"]} ${isDarkMode ? Style["dark"] : ""}`}>
          {filteredClasses.map((classItem, index) => (
            <Link
              key={classItem.index || index}
              href={getClassUrl(classItem)}
              style={{ display: "block", margin: "5px 0" }}
            >
              <li
                className={`${Style["element"]} ${
                  isDarkMode ? Style["dark"] : ""
                }`}
              >
                {classItem.originalName}
              </li>
            </Link>
          ))}
        </ul>
      ) : (
        <p
          className={`${Style["elementn"]} ${isDarkMode ? Style["dark"] : ""}`}
        >
          Для {numb} классов нет расписания ☹️
        </p>
      )}
    </div>
  );
};

export const ClassGroup11 = ({ numb }) => {
  const { isDarkMode } = useContext(ThemeContext);
  const [classes, setClasses] = useState([]);
  const [activeSet, setActiveSet] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const data = await ApiService.getClassesList();
        if (data?.success && data.classes) {
          setClasses(data.classes);
        } else {
          setClasses([]);
        }
      } catch (e) {
        console.error("Ошибка загрузки классов:", e);
        setError(e.message);
      }
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const data = await ApiService.getAllSchedule();
        const rows = data?.schedule?.data;

        if (Array.isArray(rows)) {
          const set = new Set();

          rows.forEach((row) => {
            const cls = normalize(row.class);
            if (!cls) return;

            if (hasAnyLesson(row)) {
              set.add(cls);
            }
          });

          setActiveSet(set);
        }
      } catch (e) {
        console.warn("Не удалось получить расписание:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, []);

  const filteredClasses = classes.filter((classItem) => {
    if (!classItem?.originalName || !classItem?.name) return false;

    const original = classItem.originalName.toString().trim();
    const apiName = normalize(classItem.name);

    const startsWithNumber = original.startsWith(numb.toString());
    const isActive = activeSet.has(apiName);

    return startsWithNumber && isActive;
  });

  const getClassUrl = (classItem) => {
    if (!classItem?.name) return "";
    const classWithoutSpace = normalize(classItem.name);

    if (/^\d+$/.test(classWithoutSpace)) {
      return `/sorting/class/${classWithoutSpace}A`;
    }

    return `/sorting/class/${classWithoutSpace}`;
  };

  if (loading) {
    return (
      <p className={`${Style["elementn"]} ${isDarkMode ? Style["dark"] : ""}`}>
        Загрузка {numb} классов...
      </p>
    );
  }

  if (error) {
const errorMessages = {
  'Failed to fetch': 'Не удалось подключиться к серверу',
  'HTTP error! status: 404': 'На сервере нет расписания ☹️',
};

return (
  <p className={`${Style["elementn"]} ${isDarkMode ? Style["dark"] : ""}`}>
    {errorMessages[error] || `Ошибка загрузки: ${error}`}
  </p>
);  }

  return (
    <div>
      {filteredClasses.length > 0 ? (
        <ul className={`${Style["ull"]} ${isDarkMode ? Style["dark"] : ""}`}>
          {filteredClasses.map((classItem, index) => (
            <Link
              key={classItem.index || index}
              href={getClassUrl(classItem)}
              style={{ display: "block", margin: "5px 0" }}
            >
              <li
                className={`${Style["element"]} ${
                  isDarkMode ? Style["dark"] : ""
                }`}
              >
                {classItem.originalName}
              </li>
            </Link>
          ))}
        </ul>
      ) : (
        <p
          className={`${Style["elementn"]} ${isDarkMode ? Style["dark"] : ""}`}
        >
          Для {numb} классов нет расписания ☹️
        </p>
      )}
    </div>
  );
};
