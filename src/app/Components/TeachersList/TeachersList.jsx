"use client";
import { Teacher } from "../Teacher/Teacher";
import Style from "./TeachersList.module.css";
import { useContext, useEffect, useState } from "react";
import ThemeContext from "@/context/ThemeContext";
import ApiService from "../../../../services/api";

export const TeachersList = ({ isListOpen }) => {
  const { isDarkMode } = useContext(ThemeContext);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await ApiService.getAllTeachers();

        if (res && res.success && Array.isArray(res.teachers)) {
          const formatted = res.teachers
            .map((t) => {
              if (typeof t === "string") return t;
              if (t?.name) return t.name;
              if (t?.teacher) return t.teacher;
              return null;
            })
            .filter((name) => {
              if (!name) return false;
              if (typeof name !== "string") return false;
              const trimmed = name.trim();
              if (!trimmed) return false;
              if (trimmed === "0") return false; // ❌ убираем "0"
              return true;
            })
            .map((name) => ({ name }));

          setTeachers(formatted);
        } else {
          throw new Error("Некорректный формат ответа");
        }
      } catch (err) {
        console.error("❌ Ошибка загрузки учителей:", err);
        setError(err.message || "Ошибка загрузки");
        setTeachers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTeachers();
  }, []);

  const sortedTeachers = teachers
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((teacher, index) => ({
      ...teacher,
      index: index + 1,
    }));

  if (loading) {
    return (
      <div
        className={`${Style.container} ${
          isListOpen ? Style.shifted : ""
        } ${isDarkMode ? Style.dark : ""}`}
      >
        <div className={Style.noTeachers}>
          <p>Загрузка учителей...</p>
        </div>
      </div>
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
    <div
      className={`${Style.container} ${
        isListOpen ? Style.shifted : ""
      } ${isDarkMode ? Style.dark : ""}`}
    >
      {sortedTeachers.length > 0 ? (
        sortedTeachers.map((teacher) => (
          <Teacher
            key={teacher.index}
            name={teacher.name}
            index={teacher.index}
          />
        ))
      ) : (
        <div className={Style.noTeachers}>
          <p>Учителя не найдены</p>
        </div>
      )}
    </div>
  );
};
