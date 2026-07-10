-- Seed roadmap phases and tasks (matches src/data/roadmap.ts)

INSERT INTO roadmap_phases (id, title, description, month, order_index) VALUES
  ('phase-1', 'Основы IT', 'Компьютерные сети, Linux, основы программирования на Python', 1, 1),
  ('phase-2', 'Кибербезопасность 101', 'CIA-триада, криптография, аутентификация и авторизация', 2, 2),
  ('phase-3', 'Сетевые атаки и защита', 'Wireshark, firewall, IDS/IPS, основы пентеста', 3, 3),
  ('phase-4', 'Веб-безопасность', 'OWASP Top 10, XSS, SQLi, CSRF, безопасная разработка', 4, 4),
  ('phase-5', 'Практика и CTF', 'HackTheBox, TryHackMe, собственные лабораторные работы', 5, 5),
  ('phase-6', 'Поступление', 'Портфолио, подготовка к экзаменам, собеседования', 6, 6);

INSERT INTO tasks (id, phase_id, title, description, type, xp_reward, order_index, estimated_hours) VALUES
  ('t-1-1', 'phase-1', 'Изучить модель OSI и TCP/IP', 'Разобрать 7 уровней OSI, протоколы TCP/UDP, IP-адресацию', 'theory', 50, 1, 4),
  ('t-1-2', 'phase-1', 'Установить Linux (VM)', 'Настроить виртуальную машину с Ubuntu, освоить базовые команды', 'practice', 75, 2, 3),
  ('t-1-3', 'phase-1', 'Python: основы синтаксиса', 'Переменные, циклы, функции, работа с файлами', 'practice', 75, 3, 6),
  ('t-1-4', 'phase-1', 'Тест: Основы IT', 'Самопроверка по сетям и Linux', 'quiz', 100, 4, 1),
  ('t-2-1', 'phase-2', 'CIA-триада и модели угроз', 'Confidentiality, Integrity, Availability — основы ИБ', 'theory', 50, 1, 3),
  ('t-2-2', 'phase-2', 'Симметричное и асимметричное шифрование', 'AES, RSA, хеширование, цифровые подписи', 'theory', 75, 2, 5),
  ('t-2-3', 'phase-2', 'Настроить SSH-ключи', 'Генерация ключей, отключение парольной аутентификации', 'practice', 100, 3, 2),
  ('t-2-4', 'phase-2', 'Тест: Криптография', 'Вопросы по шифрованию и хешированию', 'quiz', 100, 4, 1);

-- Sample quiz for t-1-4
INSERT INTO quiz_questions (task_id, question, options, correct_index, explanation) VALUES
  ('t-1-4', 'На каком уровне OSI работает протокол TCP?', '["Физический", "Сетевой", "Транспортный", "Прикладной"]', 2, 'TCP работает на 4-м (транспортном) уровне модели OSI'),
  ('t-1-4', 'Какая команда показывает IP-адрес в Linux?', '["ip addr", "ls -la", "cat /etc/passwd", "chmod +x"]', 0, 'ip addr (или ifconfig) показывает сетевые интерфейсы и IP-адреса');