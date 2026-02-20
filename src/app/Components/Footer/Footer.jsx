"use client";
import React, { useContext, useState } from "react";
import ThemeContext from "@/context/ThemeContext";
import "./Footer.css";
import Link from "next/link";
import LastUpdate from "../LastUpdate/LastUpdate";

export const Footer = () => {
  const { isDarkMode } = useContext(ThemeContext);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className={`footer ${isDarkMode ? "dark" : ""}`}>
        <div className="cont2">
          <div className="cont1">
            <h1 className={`ttll ${isDarkMode ? "dark" : ""}`}>
              Расписание занятий
            </h1>
            <h1 className={`school ${isDarkMode ? "dark" : ""}`}>
              МБОУ "Шалинская СОШ №45"
            </h1>
          </div>
          <Link href={"/"}>
            <img
              src="/logo.png"
              className={`logo ${isDarkMode ? "dark" : ""}`}
            />
          </Link>
        </div>

        <div className="cont44">
          <div className="cont33">
            <div className="goodLinks">
              <p>
                <a
                  href="https://school45-shalya.edusite.ru/p1aa1.html"
                  target="_blank"
                  className={`linka ${isDarkMode ? "dark" : ""}`}
                >
                  Сайт школы
                </a>
              </p>
              <p>
                <a
                  href="https://vk.com/shalya_school45"
                  target="_blank"
                  className={`linka ${isDarkMode ? "dark" : ""}`}
                >
                  Страница ВК школы
                </a>
              </p>
               <p>
                <a
                  href="https://t.me/serflyyy"
                  target="_blank"
                  className={`linka ${isDarkMode ? "dark" : ""}`}
                >
                  Предложить идею
                </a>
              </p>
            </div>
          </div>

          {/* КНОПКА вместо блока */}
          <button
            className={`reportButton ${isDarkMode ? "dark" : ""}`}
            onClick={() => setIsOpen(true)}
          >
            Сообщить об ошибке
          </button>
        </div>

        <div className={`yrs ${isDarkMode ? "dark" : ""}`}>
          <LastUpdate />
        </div>
      </div>

      {/* POPUP */}
      {isOpen && (
        <div className="popupOverlay" onClick={() => setIsOpen(false)}>
          <div
            className={`popupContent ${isDarkMode ? "dark" : ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="popupClose" onClick={() => setIsOpen(false)}>
              ✕
            </button>

            <h2>Сообщить об ошибке </h2>
            <br></br>
            <p>
              Если вы обнаружили ошибку в работе сайта, пожалуйста свяжитесь со
              мной в ВК или Telegram, отправьте скриншоты и описание проблемы.
            </p>
            <a href="https://t.me/serflyyy" target="blank">
              <div className={`appDiv ${isDarkMode ? "dark" : ""}`}>
                <img
                  src="/tg.png"
                  className={`app ${isDarkMode ? "dark" : ""}`}
                />{" "}
                @serflyyy
              </div>
            </a>

            <a href="https://vk.ru/serflyyy" target="blank">
              <div className={`appDiv ${isDarkMode ? "dark" : ""}`}>
                <img
                  src="/vk.png"
                  className={`app ${isDarkMode ? "dark" : ""}`}
                />{" "}
                @serflyyy
              </div>
            </a>
          </div>
        </div>
      )}
    </>
  );
};
