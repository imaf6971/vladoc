"use client";

import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";

export default function Home() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-4xl flex-col items-center justify-center gap-12 py-32 px-8 sm:px-16">
        <div className="flex flex-col items-center gap-6 text-center">
          <h1
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="relative inline-block text-5xl font-bold leading-tight tracking-tight text-black dark:text-zinc-50 sm:text-6xl cursor-default"
          >
            <span
              className={clsx(
                "inline-block transition-all duration-500 ease-in-out",
                isHovered
                  ? "opacity-0 transform -translate-y-4 scale-95"
                  : "opacity-100 transform translate-y-0 scale-100"
              )}
            >
              Vladoc
            </span>
            <span
              className={clsx(
                "absolute left-1/2 top-0 inline-block whitespace-nowrap -translate-x-1/2 transition-all duration-500 ease-in-out",
                isHovered
                  ? "opacity-100 transform scale-100"
                  : "opacity-0 transform scale-95"
              )}
            >
              Vlad doc
            </span>
          </h1>
          <p className="max-w-2xl text-2xl font-medium leading-8 text-zinc-600 dark:text-zinc-400 sm:text-3xl">
            Документация по веб-разработке
          </p>
          <p className="max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400 sm:text-xl">
            Полная документация по основным библиотекам и фреймворкам для
            веб-разработки на русском языке
          </p>
        </div>

        <div className="flex flex-col gap-6 w-full max-w-2xl">
          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/ru/docs/react/learn"
              className="group rounded-lg border border-zinc-200 bg-white p-6 transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
            >
              <h2 className="mb-2 text-lg font-semibold text-black dark:text-zinc-50">
                React
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Библиотека для создания пользовательских интерфейсов
              </p>
            </Link>
            <Link
              href="/ru/docs/nextjs"
              className="group rounded-lg border border-zinc-200 bg-white p-6 transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
            >
              <h2 className="mb-2 text-lg font-semibold text-black dark:text-zinc-50">
                Next.js
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                React-фреймворк для продакшена с полным набором инструментов
              </p>
            </Link>
            <Link
              href="/ru/docs/tanstack-query"
              className="group rounded-lg border border-zinc-200 bg-white p-6 transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
            >
              <h2 className="mb-2 text-lg font-semibold text-black dark:text-zinc-50">
                TanStack Query
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Мощная библиотека для управления состоянием сервера
              </p>
            </Link>
            <Link
              href="/ru/docs"
              className="group rounded-lg border border-zinc-200 bg-white p-6 transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
            >
              <h2 className="mb-2 text-lg font-semibold text-black dark:text-zinc-50">
                И многое другое
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Документация по другим популярным инструментам веб-разработки
              </p>
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <Link
            href="/en/docs"
            className="group flex h-12 w-full items-center justify-center gap-2 rounded-full bg-black px-8 text-white shadow-sm transition-all hover:opacity-90 hover:shadow-md dark:bg-white dark:text-black sm:w-auto"
          >
            <span>Оригинальная документация</span>
            <svg
              className="h-5 w-5 transition-transform group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9 5l7 7-7 7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <Link
            href="/ru/docs"
            className="group flex h-12 w-full items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-8 text-black shadow-sm transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:border-zinc-700 sm:w-auto"
          >
            <span>Перевод</span>
            <svg
              className="h-5 w-5 transition-transform group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9 5l7 7-7 7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>

        <div className="flex flex-col gap-6 w-full max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-black dark:text-zinc-50 sm:text-4xl">
            Миссия проекта
          </h2>
          <div className="flex flex-col gap-4 text-lg leading-8 text-zinc-700 dark:text-zinc-300 sm:text-xl">
            <p>
              Я верю, что веб-разработка (и не только) должна быть доступна
              каждому, независимо от языка на котором он говорит.
            </p>
            <p>
              Я хочу сделать современные технологии и инструменты веб-разработки
              доступными для всех русскоязычных разработчиков, предоставляя
              качественную, актуальную и понятную документацию на русском языке.
            </p>
            <p className="text-base text-zinc-600 dark:text-zinc-400 sm:text-lg">
              От новичков до опытных разработчиков — я создаю ресурс, который
              поможет каждому расти и развиваться в мире веб-технологий.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6 w-full max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-black dark:text-zinc-50 sm:text-4xl">
            Как я могу помочь
          </h2>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 sm:text-xl">
            Хотите внести вклад в проект?
            <br />
            Присоединяйтесь к разработке или свяжитесь со мной!
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <a
              href="https://github.com/imaf6971/vladock"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-12 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-6 text-black transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:border-zinc-700"
            >
              <svg
                className="h-5 w-5"
                fill="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              <span className="font-medium">GitHub</span>
            </a>
            <a
              href="https://t.me/imaf6971"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-12 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-6 text-black transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:border-zinc-700"
            >
              <svg
                className="h-5 w-5"
                fill="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
              </svg>
              <span className="font-medium">Telegram</span>
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
