"use client";
import React, { useEffect, useContext, useState } from "react";
import ThemeContext from "@/context/ThemeContext";
import Style from "./ScheduleTeacher.module.css";
import { NotFound } from "../NotFound/NotFound";
import LastUpdate from "../LastUpdate/LastUpdate";
import Back from "../Back/Back";
import ApiService from "../../../../services/api";

const ScheduleTeacher = ({ teacherName }) => {
  const { isDarkMode } = useContext(ThemeContext);
  const [teacherSchedule, setTeacherSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [decodedTeacherName, setDecodedTeacherName] = useState("");

  const [currentWeek, setCurrentWeek] = useState(null);
  const [loadingWeek, setLoadingWeek] = useState(false);

  const formatTeacherName = (teacher) => {
    if (!teacher) return "";

    const teacherParts = teacher.split(" ");
    const lastName = teacherParts[0];

    if (teacherParts.length > 1) {
      const initials = teacherParts
        .slice(1)
        .map((name) =>
          name.length <= 2
            ? name.endsWith(".")
              ? name
              : name + "."
            : name.charAt(0) + "."
        )
        .join(" ");

      return `${lastName} ${initials}`;
    }

    return lastName;
  };

  useEffect(() => {
    if (decodedTeacherName) {
      const formatted = formatTeacherName(decodedTeacherName);
      document.title = `Учитель | ${formatted}`;
    }
  }, [decodedTeacherName]);

  const fetchTeacherSchedule = async () => {
    try {
      setLoading(true);
      setError(null);
      setNotFound(false);

      const decodedName = decodeURIComponent(teacherName);
      setDecodedTeacherName(decodedName);

      const result = await ApiService.getTeacherSchedule(decodedName);

      if (result.success && result.schedule) {
        const lessons = formatLessonsFromApi(result.schedule);

        if (!lessons || lessons.length === 0) {
          setNotFound(true);
        } else {
          setTeacherSchedule({
            teacher: result.teacher,
            lessons,
          });
        }

        try {
          const info = await ApiService.getFileInfo();
          if (info.success && info.fileInfo) {
            setLastUpdate(info.fileInfo.lastModified);
          }
        } catch (infoError) {
          console.warn("Не удалось получить информацию о файле:", infoError);
        }
      } else {
        if (result.error && result.error.includes("не найден")) {
          setNotFound(true);
        } else {
          setError(result.error || "Расписание не найдено");
        }
      }
    } catch (err) {
      setError(err.message || "Ошибка при загрузке расписания");
    } finally {
      setLoading(false);
    }
  };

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

  const formatLessonsFromApi = (scheduleData) => {
    const lessons = [];
    const days = ["monday", "tuesday", "wednesday", "thursday", "friday"];

    days.forEach((day) => {
      const dayLessons = scheduleData[day] || [];
      dayLessons.forEach((lesson) => {
        if (lesson.groups && Array.isArray(lesson.groups)) {
          lesson.groups.forEach((group) => {
            if (
              group.teacher &&
              group.teacher
                .toLowerCase()
                .includes(decodedTeacherName.toLowerCase())
            ) {
              lessons.push({
                day: day,
                lesson: lesson.lessonNumber,
                lessonName: group.subject,
                room: group.room,
                className: lesson.className,
                group: group.group,
              });
            }
          });
        } else if (lesson.subject && lesson.subject !== "0") {
          lessons.push({
            day: day,
            lesson: lesson.lessonNumber,
            lessonName: lesson.subject,
            room: lesson.room,
            className: lesson.className,
          });
        }
      });
    });

    return lessons;
  };

  useEffect(() => {
    fetchTeacherSchedule();
    fetchCurrentWeek();
  }, [teacherName]);

  const convertClassLetterToRussian = (className) => {
    if (!className) return "";

    const classLetterMap = {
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

    const match = className.match(/^(\d+)([A-Za-z])?$/);
    if (match) {
      const digit = match[1];
      const letter = match[2] || "";
      const russianLetter = classLetterMap[letter.toUpperCase()] || letter;
      return `${digit}${russianLetter ? russianLetter : ""}`;
    }

    return className;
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
          <div className={Style.weekText}>{currentWeek.title}</div>
        </div>
      </div>
    );
  };

  if (notFound) {
    return (
      <div
        className={`${Style.scheduleContainer} ${isDarkMode ? Style.dark : ""}`}
      >
        <CurrentWeekDisplay />
        <NotFound
          typePage="расписание"
          additionalMessage={`Учитель ${formatTeacherName(
            decodedTeacherName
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
            onClick={fetchTeacherSchedule}
            className={`${Style.retryButton} ${isDarkMode ? Style.dark : ""}`}
          >
            Повторить попытку
          </button>
        </div>
      </div>
    );
  }

  if (
    !teacherSchedule ||
    !teacherSchedule.lessons ||
    teacherSchedule.lessons.length === 0
  ) {
    return (
      <div
        className={`${Style.scheduleContainer} ${isDarkMode ? Style.dark : ""}`}
      >
        <CurrentWeekDisplay />
        <NotFound
          typePage="расписание"
          additionalMessage={`Расписание для учителя ${formatTeacherName(
            decodedTeacherName
          )} отсутствует`}
        />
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

      <h1
        className={`${Style.teacherNameTitle} ${isDarkMode ? Style.dark : ""}`}
      >
        {formatTeacherName(teacherSchedule.teacher || decodedTeacherName)}
      </h1>

      {daysOfWeekInRussian.map((day, dayIndex) => {
        const dayLessons = teacherSchedule.lessons.filter(
          (lesson) => lesson.day === daysOfWeek[dayIndex]
        );

        const lessonsByNumber = {};

        dayLessons.forEach((lesson) => {
          const lessonNumber = lesson.lesson;
          if (!lessonsByNumber[lessonNumber]) {
            lessonsByNumber[lessonNumber] = [];
          }
          lessonsByNumber[lessonNumber].push({
            lesson: lesson.lessonName,
            room: lesson.room,
            number: lesson.lesson,
            className: convertClassLetterToRussian(lesson.className),
            group: lesson.group,
          });
        });

        const groupedLessons = Object.keys(lessonsByNumber)
          .sort((a, b) => a - b)
          .map((number) => ({
            number: parseInt(number),
            lessons: lessonsByNumber[number],
          }));

        if (groupedLessons.length === 0) return null;

        return (
          <div
            key={day}
            className={`${Style.dayContainer} ${isDarkMode ? Style.dark : ""}`}
          >
            <h2
              className={`${Style.dayOfWeek} ${isDarkMode ? Style.dark : ""}`}
            >
              {day}
            </h2>

            <div className={Style.lessonsWrapper}>
              {groupedLessons.map((group, groupIndex) => (
                <div
                  key={`${day}-${group.number}`}
                  className={`${Style.lessonGroup} ${
                    isDarkMode ? Style.dark : ""
                  }`}
                >
                  <h3
                    className={`${Style.numb} ${
                      isDarkMode ? Style.dark : ""
                    }`}
                  >
                    {group.number} урок
                  </h3>

                  <div className={Style.lessonsContainer}>
                    {group.lessons.map((lessonObj, lessonIndex) => (
                      <div
                        key={`${day}-${group.number}-${lessonIndex}`}
                        className={`${Style.lessonItem} ${
                          isDarkMode ? Style.dark : ""
                        }`}
                      >
                        <p
                          className={`${Style.less} ${
                            isDarkMode ? Style.dark : ""
                          }`}
                        >
                          {lessonObj.lesson}{" "}
                          {lessonObj.className && `| ${lessonObj.className}`}
                          {lessonObj.group &&
                            ` (группа ${lessonObj.group})`}
                        </p>

                        {lessonObj.room !== "0" && (
                          <p
                            className={`${Style.room} ${
                              isDarkMode ? Style.dark : ""
                            }`}
                          >
                            📍 {lessonObj.room}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {groupIndex < groupedLessons.length - 1 && (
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

export default ScheduleTeacher;
