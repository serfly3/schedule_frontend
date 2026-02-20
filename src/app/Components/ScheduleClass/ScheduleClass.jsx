"use client";
import React, { useEffect, useContext, useState } from "react";
import ThemeContext from "@/context/ThemeContext";
import Style from "./ScheduleClass.module.css";
import LastUpdate from "../LastUpdate/LastUpdate";
import Back from "../Back/Back";
import ApiService from "../../../../services/api";
import { NotFound } from "../NotFound/NotFound";

const ScheduleClass = ({ className }) => {
  const { isDarkMode } = useContext(ThemeContext);
  const [scheduleData, setScheduleData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [noLessons, setNoLessons] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);

  const [currentWeek, setCurrentWeek] = useState(null);
  const [loadingWeek, setLoadingWeek] = useState(false);

  const fetchCurrentWeek = async () => {
    try {
      setLoadingWeek(true);
      const data = await ApiService.getAllSchedule();
      if (data && data.success) {
        setCurrentWeek({
          title: data.title || "Без названия",
        });
      }
    } catch (error) {
      console.error("Ошибка при загрузке информации о неделе:", error);
    } finally {
      setLoadingWeek(false);
    }
  };

  useEffect(() => {
    fetchClassSchedule();
    fetchCurrentWeek();
  }, [className]);

  const fetchClassSchedule = async () => {
    try {
      setLoading(true);
      setError(null);
      setNotFound(false);
      setNoLessons(false);

      const result = await ApiService.getClassSchedule(className);

      if (result.success && result.schedule) {
        setScheduleData(result);

        const hasAnyLessons = checkIfAnyLessonsExist(result.schedule);
        if (!hasAnyLessons) setNoLessons(true);

        try {
          const info = await ApiService.getLastUpdate();
          if (info.success && info.lastModified) {
            setLastUpdate(info.lastModified);
          }
        } catch {}
      } else {
        setNotFound(true);
      }
    } catch (err) {
      console.error("Ошибка при загрузке расписания:", err);
      setError(err.message || "Ошибка при загрузке расписания");
    } finally {
      setLoading(false);
    }
  };

  const checkIfAnyLessonsExist = (schedule) => {
    if (!schedule) return false;

    const days = ["monday", "tuesday", "wednesday", "thursday", "friday"];

    for (const day of days) {
      const daySchedule = schedule[day];
      if (Array.isArray(daySchedule)) {
        const hasRealLesson = daySchedule.some((lesson) => {
          if (lesson.groups) {
            return lesson.groups.some(
              (g) => g.subject && g.subject !== "0"
            );
          }
          return lesson.subject && lesson.subject !== "0";
        });

        if (hasRealLesson) return true;
      }
    }

    return false;
  };

  const convertClassNameToRussian = (className) => {
    if (!className) return "";

    const match = className.match(/^(\d+)([A-Za-z])?$/);
    if (match) {
      const digit = match[1];
      const letter = match[2] || "";

      const classMap = {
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

      const russianLetter = classMap[letter.toUpperCase()] || letter;
      return `${digit}${russianLetter ? " " + russianLetter : ""}`;
    }

    return className;
  };

  const formatTeacherName = (teacher) => {
    if (!teacher || teacher === "0") return null;

    const parts = teacher.trim().split(" ");
    const lastName = parts[0];
    const initials = parts
      .slice(1)
      .map((n) => n.charAt(0) + ".")
      .join(" ");

    return `🙂 ${lastName} ${initials}`;
  };

  const formatRoom = (room) => {
    if (!room || room === "0") return null;
    return `📍 ${room}`;
  };

  const hasRealLessons = (daySchedule) => {
    if (!Array.isArray(daySchedule)) return false;

    return daySchedule.some((lesson) => {
      if (lesson.groups) {
        return lesson.groups.some(
          (g) => g.subject && g.subject !== "0"
        );
      }
      return lesson.subject && lesson.subject !== "0";
    });
  };

  const CurrentWeekDisplay = () => {
    if (loadingWeek) {
      return (
        <div
          className={`${Style.currentWeekDisplay} ${
            isDarkMode ? Style.dark : ""
          }`}
        >
          <p>Загрузка информации о неделе...</p>
        </div>
      );
    }

    if (!currentWeek) return null;

    return (
      <div
        className={`${Style.currentWeekDisplay} ${
          isDarkMode ? Style.dark : ""
        }`}
      >
        <div className={Style.weekInfoContent}>
          <div className={Style.weekText}>
            {currentWeek.title || "Без названия"}
          </div>
        </div>
      </div>
    );
  };

  if (
    notFound ||
    noLessons ||
    (!loading && (!scheduleData || !scheduleData.schedule))
  ) {
    return (
      <div
        className={`${Style.scheduleContainer} ${isDarkMode ? Style.dark : ""}`}
      >
        <CurrentWeekDisplay />
        <NotFound
          typePage="расписание"
          additionalMessage={`Класс ${convertClassNameToRussian(
            className
          )} не найден или расписание отсутствует`}
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div
        className={`${Style.scheduleContainer} ${isDarkMode ? Style.dark : ""}`}
      >
        <CurrentWeekDisplay />
        <div className={Style.loadingContainer}>
          <div className={Style.spinner}></div>
          <p>Загрузка расписания...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`${Style.scheduleContainer} ${isDarkMode ? Style.dark : ""}`}
      >
        <CurrentWeekDisplay />
        <div className={Style.errorContainer}>
          <p className={Style.errorMessage}>Ошибка: {error}</p>
          <button
            onClick={fetchClassSchedule}
            className={`${Style.retryButton} ${isDarkMode ? Style.dark : ""}`}
          >
            Повторить попытку
          </button>
        </div>
      </div>
    );
  }

  const daysOfWeekInRussian = [
    "Понедельник",
    "Вторник",
    "Среда",
    "Четверг",
    "Пятница",
  ];

  const daysOfWeek = ["monday", "tuesday", "wednesday", "thursday", "friday"];

  return (
    <div
      className={`${Style.scheduleContainer} ${isDarkMode ? Style.dark : ""}`}
    >
      <div className={Style.headerContainer}>
        <div className={Style.backContainer}>
          <Back />
        </div>
        <div className={Style.lastUpdateContainer}>
          <LastUpdate date={lastUpdate} />
        </div>
        <div className={Style.emptySpace}></div>
      </div>

      <CurrentWeekDisplay />

      <h1 className={`${Style.classNameTitle} ${isDarkMode ? Style.dark : ""}`}>
        {convertClassNameToRussian(scheduleData.className || className)}
      </h1>

      {daysOfWeekInRussian.map((dayName, dayIndex) => {
        const dayKey = daysOfWeek[dayIndex];
        const daySchedule = scheduleData.schedule[dayKey];

        if (!daySchedule || !hasRealLessons(daySchedule)) return null;

        const realLessons = daySchedule.filter((lesson) => {
          if (lesson.groups) {
            return lesson.groups.some(
              (g) => g.subject && g.subject !== "0"
            );
          }
          return lesson.subject && lesson.subject !== "0";
        });

        return (
          <div
            key={dayKey}
            className={`${Style.dayContainer} ${isDarkMode ? Style.dark : ""}`}
          >
            <h2
              className={`${Style.dayOfWeek} ${isDarkMode ? Style.dark : ""}`}
            >
              {dayName}
            </h2>

            <div className={Style.lessonsWrapper}>
              {realLessons.map((lessonObj, index) => (
                <div
                  key={`${dayKey}-${index}`}
                  className={`${Style.lesson} ${
                    isDarkMode ? Style.dark : ""
                  }`}
                >
                  <h3
                    className={`${Style.numb} ${
                      isDarkMode ? Style.dark : ""
                    }`}
                  >
                    {lessonObj.lessonNumber} урок
                  </h3>

                  {lessonObj.groups && lessonObj.groups.length > 1 ? (
                    <div className={Style.groupsGrid}>
                      {lessonObj.groups.map((group, i) => (
                        <div key={i} className={`${Style.groupCard} ${isDarkMode ? Style.dark : ""}`}>
                          <p className={`${Style.less} ${isDarkMode ? Style.dark : ""}`}>{group.subject}</p>
                          {group.teacher && (
                            <p className={`${Style.teach} ${isDarkMode ? Style.dark : ""}`}>
                              {formatTeacherName(group.teacher)}
                            </p>
                          )}
                          {group.room && (
                            <p className={`${Style.room} ${isDarkMode ? Style.dark : ""}`}>
                              {formatRoom(group.room)}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : lessonObj.groups ? (
                    <>
                      <p className={`${Style.less} ${isDarkMode ? Style.dark : ""}`}>
                        {lessonObj.groups[0].subject}
                      </p>
                      {lessonObj.groups[0].teacher && (
                        <p className={`${Style.teach} ${isDarkMode ? Style.dark : ""}`}>
                          {formatTeacherName(
                            lessonObj.groups[0].teacher
                          )}
                        </p>
                      )}
                      {lessonObj.groups[0].room && (
                        <p className={`${Style.room} ${isDarkMode ? Style.dark : ""}`}>
                          {formatRoom(lessonObj.groups[0].room)}
                        </p>
                      )}
                    </>
                  ) : (
                    <>
                      <p className={`${Style.less} ${isDarkMode ? Style.dark : ""}`}>{lessonObj.subject}</p>
                      {lessonObj.teacher && (
                        <p className={`${Style.teach} ${isDarkMode ? Style.dark : ""}`}>
                          {formatTeacherName(lessonObj.teacher)}
                        </p>
                      )}
                      {lessonObj.room && (
                        <p className={`${Style.room} ${isDarkMode ? Style.dark : ""}`}>
                          {formatRoom(lessonObj.room)}
                        </p>
                      )}
                    </>
                  )}

                  {index < realLessons.length - 1 && (
                    <hr className={isDarkMode ? Style.dark : ""} />
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ScheduleClass;
