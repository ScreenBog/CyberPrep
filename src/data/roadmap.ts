import type { RoadmapPhase, Task } from "@/types";

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: "phase-1",
    title: "Основы IT",
    description: "Компьютерные сети, Linux, основы программирования на Python",
    month: 1,
    order_index: 1,
  },
  {
    id: "phase-2",
    title: "Кибербезопасность 101",
    description: "CIA-триада, криптография, аутентификация и авторизация",
    month: 2,
    order_index: 2,
  },
  {
    id: "phase-3",
    title: "Сетевые атаки и защита",
    description: "Wireshark, firewall, IDS/IPS, основы пентеста",
    month: 3,
    order_index: 3,
  },
  {
    id: "phase-4",
    title: "Веб-безопасность",
    description: "OWASP Top 10, XSS, SQLi, CSRF, безопасная разработка",
    month: 4,
    order_index: 4,
  },
  {
    id: "phase-5",
    title: "Практика и CTF",
    description: "HackTheBox, TryHackMe, собственные лабораторные работы",
    month: 5,
    order_index: 5,
  },
  {
    id: "phase-6",
    title: "Поступление",
    description: "Портфолио, подготовка к экзаменам, собеседования",
    month: 6,
    order_index: 6,
  },
];

export const ROADMAP_TASKS: Task[] = [
  // Phase 1
  { id: "t-1-1", phase_id: "phase-1", title: "Изучить модель OSI и TCP/IP", description: "Разобрать 7 уровней OSI, протоколы TCP/UDP, IP-адресацию", type: "theory", xp_reward: 50, order_index: 1, estimated_hours: 4 },
  { id: "t-1-2", phase_id: "phase-1", title: "Установить Linux (VM)", description: "Настроить виртуальную машину с Ubuntu, освоить базовые команды", type: "practice", xp_reward: 75, order_index: 2, estimated_hours: 3 },
  { id: "t-1-3", phase_id: "phase-1", title: "Python: основы синтаксиса", description: "Переменные, циклы, функции, работа с файлами", type: "practice", xp_reward: 75, order_index: 3, estimated_hours: 6 },
  { id: "t-1-4", phase_id: "phase-1", title: "Тест: Основы IT", description: "Самопроверка по сетям и Linux", type: "quiz", xp_reward: 100, order_index: 4, estimated_hours: 1 },
  // Phase 2
  { id: "t-2-1", phase_id: "phase-2", title: "CIA-триада и модели угроз", description: "Confidentiality, Integrity, Availability — основы ИБ", type: "theory", xp_reward: 50, order_index: 1, estimated_hours: 3 },
  { id: "t-2-2", phase_id: "phase-2", title: "Симметричное и асимметричное шифрование", description: "AES, RSA, хеширование, цифровые подписи", type: "theory", xp_reward: 75, order_index: 2, estimated_hours: 5 },
  { id: "t-2-3", phase_id: "phase-2", title: "Настроить SSH-ключи", description: "Генерация ключей, отключение парольной аутентификации", type: "practice", xp_reward: 100, order_index: 3, estimated_hours: 2 },
  { id: "t-2-4", phase_id: "phase-2", title: "Тест: Криптография", description: "Вопросы по шифрованию и хешированию", type: "quiz", xp_reward: 100, order_index: 4, estimated_hours: 1 },
  // Phase 3
  { id: "t-3-1", phase_id: "phase-3", title: "Анализ трафика в Wireshark", description: "Захват и фильтрация пакетов, разбор HTTP/DNS", type: "practice", xp_reward: 100, order_index: 1, estimated_hours: 4 },
  { id: "t-3-2", phase_id: "phase-3", title: "Настроить firewall (iptables/ufw)", description: "Правила фильтрации, NAT, port forwarding", type: "practice", xp_reward: 100, order_index: 2, estimated_hours: 3 },
  { id: "t-3-3", phase_id: "phase-3", title: "Сканирование с Nmap", description: "Host discovery, port scan, service detection", type: "practice", xp_reward: 75, order_index: 3, estimated_hours: 3 },
  { id: "t-3-4", phase_id: "phase-3", title: "Тест: Сетевая безопасность", description: "Проверка знаний по сетевым атакам", type: "quiz", xp_reward: 100, order_index: 4, estimated_hours: 1 },
  // Phase 4
  { id: "t-4-1", phase_id: "phase-4", title: "OWASP Top 10 (2021)", description: "Изучить 10 главных уязвимостей веб-приложений", type: "theory", xp_reward: 75, order_index: 1, estimated_hours: 4 },
  { id: "t-4-2", phase_id: "phase-4", title: "Лабораторная: XSS", description: "Найти и эксплуатировать XSS в DVWA или аналоге", type: "practice", xp_reward: 150, order_index: 2, estimated_hours: 4 },
  { id: "t-4-3", phase_id: "phase-4", title: "Лабораторная: SQL Injection", description: "Union-based и blind SQLi", type: "practice", xp_reward: 150, order_index: 3, estimated_hours: 4 },
  { id: "t-4-4", phase_id: "phase-4", title: "Тест: Веб-безопасность", description: "Вопросы по OWASP и эксплуатации", type: "quiz", xp_reward: 100, order_index: 4, estimated_hours: 1 },
  // Phase 5
  { id: "t-5-1", phase_id: "phase-5", title: "TryHackMe: Pre Security", description: "Пройти путь Pre Security на TryHackMe", type: "practice", xp_reward: 200, order_index: 1, estimated_hours: 10 },
  { id: "t-5-2", phase_id: "phase-5", title: "HackTheBox: Starting Point", description: "Завершить все машины Starting Point", type: "practice", xp_reward: 250, order_index: 2, estimated_hours: 15 },
  { id: "t-5-3", phase_id: "phase-5", title: "Написать write-up", description: "Опубликовать отчёт о решении CTF-задачи", type: "project", xp_reward: 150, order_index: 3, estimated_hours: 4 },
  { id: "t-5-4", phase_id: "phase-5", title: "Тест: Пентест", description: "Финальный тест по практическим навыкам", type: "quiz", xp_reward: 150, order_index: 4, estimated_hours: 2 },
  // Phase 6
  { id: "t-6-1", phase_id: "phase-6", title: "Собрать портфолио", description: "GitHub, write-ups, сертификаты, проекты", type: "project", xp_reward: 200, order_index: 1, estimated_hours: 8 },
  { id: "t-6-2", phase_id: "phase-6", title: "Подготовка к вступительным", description: "Математика, информатика, английский", type: "theory", xp_reward: 100, order_index: 2, estimated_hours: 20 },
  { id: "t-6-3", phase_id: "phase-6", title: "Mock-собеседование", description: "Пройти пробное интервью с ментором или ботом", type: "practice", xp_reward: 150, order_index: 3, estimated_hours: 2 },
  { id: "t-6-4", phase_id: "phase-6", title: "Финальный тест готовности", description: "Комплексная проверка всех знаний", type: "quiz", xp_reward: 200, order_index: 4, estimated_hours: 2 },
];