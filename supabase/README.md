# Supabase міграції для ОФККТ Fitness

Ця папка містить SQL-скрипти для створення та наповнення бази даних фітнес-застосунку **ОФККТ Fitness**.

## Файли

- `migrations/001_init.sql` — основна схема БД та RLS-політики.
- `seed.sql` — тестові дані (адмін, тренери, клієнти, плани, розклад, записи, відвідуваність, нотатки).

## Як виконати міграції в Supabase Dashboard

1. **Відкрий Supabase Dashboard**
   - Зайди в свій проєкт Supabase.

2. **Створи міграцію (схема)**
   - Перейди в розділ **`SQL`** → вкладка **`New query`**.
   - Скопіюй вміст файлу `supabase/migrations/001_init.sql` з цього репозиторію.
   - Встав у вікно запиту.
   - Переконайся, що обрано базу даних проєкту (за замовчуванням `postgres`).
   - Натисни **`Run`**.

3. **Перевір ствірені таблиці**
   - Перейди в розділ **`Table editor`** та переконайся, що зʼявилися таблиці:
     - `profiles`, `trainers`, `plans`, `memberships`, `schedule`,
       `bookings`, `attendance`, `progress_notes`.

4. **Запусти сидування (тестові дані)**
   - Знову відкрий **`SQL`** → **`New query`**.
   - Скопіюй вміст файлу `supabase/seed.sql`.
   - Встав у вікно запиту.
   - Натисни **`Run`**.

5. **Увага щодо таблиці `auth.users`**
   - `seed.sql` створює тестових користувачів напряму в `auth.users`.
   - Схема `auth.users` може змінюватися між версіями Supabase.
   - Якщо при виконанні `seed.sql` виникають помилки по колонках:
     - Відкрий `SQL` → **`Schema`** → переглянь структуру `auth.users`.
     - За потреби відкоригуй `INSERT INTO auth.users (...)` у `seed.sql`
       (список колонок або додаткові значення).

6. **Тестові користувачі**
   - Створюються користувачі з email:
     - `admin@ofkkt-fitness.test`
     - `trainer1@ofkkt-fitness.test`, `trainer2@ofkkt-fitness.test`, `trainer3@ofkkt-fitness.test`
     - `client1@ofkkt-fitness.test` … `client5@ofkkt-fitness.test`
   - Пароль у прикладі — `"password"` (захешований на рівні БД через `crypt`).
   - Після успішного запуску `seed.sql` в `Table editor` ти побачиш:
     - 1 адміністратора (`profiles.role = 'admin'`)
     - 3 тренерів (`profiles.role = 'trainer'` + записи в `trainers`)
     - 5 клієнтів (`profiles.role = 'client'`)

7. **Подальше налаштування**
   - Можеш змінити тестові email/паролі під свої потреби.
   - За потреби відредагуй RLS-політики в `001_init.sql`, якщо потрібні інші права доступу.

