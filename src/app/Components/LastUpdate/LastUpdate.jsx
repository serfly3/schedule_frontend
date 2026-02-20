"use client";
import React, { useContext, useState, useEffect, useRef } from "react";
import Style from "./LastUpdate.module.css";
import ThemeContext from "@/context/ThemeContext";
import ApiService from "../../../../services/api";

const LastUpdate = () => {
  const [mounted, setMounted] = useState(false);
  const [lastModified, setLastModified] = useState(null);
  const [formattedDate, setFormattedDate] = useState("");
  const [relativeTime, setRelativeTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fileInfo, setFileInfo] = useState(null);
  const { isDarkMode } = useContext(ThemeContext);
  const mountedRef = useRef(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Функция для форматирования даты
  const formatDate = (date) => {
    if (!date) return "";

    try {
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      let relative = "";
      if (diffMins < 1) {
        relative = "только что";
      } else if (diffMins < 60) {
        relative = `${diffMins} ${getRussianWord(diffMins, ["минуту", "минуты", "минут"])} назад`;
      } else if (diffHours < 24) {
        relative = `${diffHours} ${getRussianWord(diffHours, ["час", "часа", "часов"])} назад`;
      } else if (diffDays < 7) {
        relative = `${diffDays} ${getRussianWord(diffDays, ["день", "дня", "дней"])} назад`;
      } else {
        const weeks = Math.floor(diffDays / 7);
        relative = `${weeks} ${getRussianWord(weeks, ["неделю", "недели", "недель"])} назад`;
      }

      const dateTime = date.toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      return {
        dateTime,
        relative,
        raw: date,
      };
    } catch (err) {
      console.error("Ошибка форматирования даты:", err);
      return {
        dateTime: date.toISOString().split("T")[0],
        relative: "",
        raw: date,
      };
    }
  };

  const getRussianWord = (number, words) => {
    const cases = [2, 0, 1, 1, 1, 2];
    return words[
      number % 100 > 4 && number % 100 < 20
        ? 2
        : cases[number % 10 < 5 ? number % 10 : 5]
    ];
  };

  const getLastUpdate = async () => {
    if (!mountedRef.current) return;

    setLoading(true);
    setError(null);

    try {
      const data = await ApiService.getLastUpdate();

      if (data.success) {
        if (data.exists && data.lastModified) {
          let date;
          if (typeof data.lastModified === "string") {
            date = new Date(data.lastModified);
          } else if (data.timestamp) {
            date = new Date(data.timestamp);
          } else if (data.fileInfo?.lastModified) {
            date = new Date(data.fileInfo.lastModified);
          }

          if (date && !isNaN(date.getTime())) {
            setLastModified(date);

            const formatted = formatDate(date);
            setFormattedDate(formatted.dateTime);
            setRelativeTime(formatted.relative);
            setFileInfo(data);
          } else {
            const now = new Date();
            setLastModified(now);
            const formatted = formatDate(now);
            setFormattedDate(formatted.dateTime);
            setRelativeTime(formatted.relative);
          }
        } else if (!data.exists) {
          setLastModified(null);
          setFormattedDate("");
          setRelativeTime("");
          setFileInfo(data);
        }
      } else {
        setError(data.error || "Ошибка при получении данных");
        setLastModified(null);
        setFormattedDate("");
      }
    } catch (err) {
      console.error("Ошибка при получении даты обновления:", err);
      setError(err.message || "Ошибка сети");
      setLastModified(null);
      setFormattedDate("");
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    getLastUpdate();

    const intervalId = setInterval(() => {
      if (mountedRef.current) {
        getLastUpdate();
      }
    }, 60000);

    return () => {
      mountedRef.current = false;
      clearInterval(intervalId);
    };
  }, []);

  if (!mounted) return null; // 💥 фикс hydration

  const renderBlockContent = () => {
    if (loading) {
      return (
        <div className={`${Style.lastUpdate} ${Style.loading} ${isDarkMode ? Style.dark : ""}`}>
          <span className={Style.spinner}></span>
          <span className={Style.loadingText}>Загрузка информации...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className={`${Style.lastUpdate} ${Style.error} ${isDarkMode ? Style.dark : ""}`}>
          <div className={Style.errorContent}>
            <div className={Style.errorText}>
              <div className={Style.errorMessage}>
                {error === "Failed to fetch" ? "Нет подключения к серверу" : error}
              </div>
            </div>
            <button onClick={getLastUpdate} className={Style.retryButton} title="Повторить попытку">
              Попробовать снова 🔄️
            </button>
          </div>
        </div>
      );
    }

    if (!lastModified && fileInfo && !fileInfo.exists) {
      return (
        <div className={`${Style.lastUpdate} ${Style.notFound} ${isDarkMode ? Style.dark : ""}`}>
          <span className={Style.notFoundIcon}></span>
          <span className={Style.notFoundText}>На сервере нет расписания ☹️</span>
          <button onClick={getLastUpdate} className={Style.retryButton} title="Проверить снова">
            🔄
          </button>
        </div>
      );
    }

    if (lastModified) {
      return (
        <div className={`${Style.lastUpdate} ${isDarkMode ? Style.dark : ""}`}>
          <div className={Style.updateInfo}>
            <span className={Style.icon}>🕒</span>
            <div className={Style.textContainer}>
              <div className={Style.mainText}>Обновлено: {formattedDate}</div>
              {relativeTime && <div className={Style.relativeTime}>{relativeTime}</div>}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={`${Style.lastUpdate} ${Style.noData} ${isDarkMode ? Style.dark : ""}`}>
        <span className={Style.noDataIcon}>❓</span>
        <span className={Style.noDataText}>Нет данных о последнем обновлении</span>
        <button onClick={getLastUpdate} className={Style.retryButton} title="Проверить">
          🔄
        </button>
      </div>
    );
  };

  return renderBlockContent();
};

export const LastUpdateInline = (props) => {
  return (
    <span className={Style.inlineUpdate}>
      <LastUpdate {...props} />
    </span>
  );
};

LastUpdate.Inline = LastUpdateInline;

export default LastUpdate;
