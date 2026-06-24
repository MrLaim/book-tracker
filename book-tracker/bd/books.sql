-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Хост: localhost
-- Время создания: Июн 24 2026 г., 18:24
-- Версия сервера: 12.2.2-MariaDB
-- Версия PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- База данных: `book_tracker`
--

-- --------------------------------------------------------

--
-- Структура таблицы `books`
--

CREATE TABLE `books` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `title` varchar(500) NOT NULL,
  `author` varchar(500) NOT NULL,
  `genre` varchar(100) DEFAULT NULL,
  `year` int(11) DEFAULT NULL,
  `cover` text DEFAULT NULL,
  `status` enum('want','reading','read') DEFAULT 'want',
  `rating` int(11) DEFAULT 0 CHECK (`rating` >= 0 and `rating` <= 5),
  `review` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп данных таблицы `books`
--

INSERT INTO `books` (`id`, `user_id`, `title`, `author`, `genre`, `year`, `cover`, `status`, `rating`, `review`, `created_at`, `updated_at`) VALUES
(6, 2, 'Приключения Шерлока Холмса', 'Артур Конан Дойл', 'зарубежные детективы, классические детективы', 2016, 'https://i1.mybook.io/p/x378/book_covers/01/79/017926f6-200d-4512-a3e4-e577446eaded.jpg', 'read', 4, 'Читать сборник рассказов про одного персонажа, да ещё такого харизматичного, одно удовольствие – как просмотр увлекательнейшего любимого сериала!\n\nШерлок будет обхитрен Женщиной! Уладит дела самого рыжего человека Англии, предотвратит кучу убийств на почве дележа наследства (самая больная тема во времена Дойла, как я поняла). Спасёт честь многих высокопоставленных личностей. После чтения Шерлока внимательнее присматриваешься к рукавам и коленкам своего собеседника :) И параноидально проверяешь все двери в доме и вентиляционные дыры :)))\n\n!!! Звание лучших рассказов делят Союз рыжих и Пестрая лента!!! Самые захватывающие, закрученное сюжеты! Высший пилотаж выдумки и воплощения на бумаге!\n\nПять зернышек апельсина и Скандал в Богемии, увы. В Скандале вообще не увидела роли Шерлока во всей истории, рассказ полноценен и не интересен и без него.', '2026-06-15 20:33:02', '2026-06-22 17:56:46'),
(11, 2, 'Дикий зверь', 'Жоэль Диккер', 'современные детективы, триллеры, зарубежные детективы', 2024, 'https://i3.mybook.io/p/x378/book_covers/86/98/8698da77-ca4b-437b-9bfc-ff564bbd7964.jpg', 'want', 4, 'Великолепная книга!!! Захватывает и не отпускает. Прочитал за раз. Развитие сюжета на пять балов.', '2026-06-18 16:46:19', '2026-06-22 17:42:19');

--
-- Индексы сохранённых таблиц
--

--
-- Индексы таблицы `books`
--
ALTER TABLE `books`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_created_at` (`created_at`);

--
-- AUTO_INCREMENT для сохранённых таблиц
--

--
-- AUTO_INCREMENT для таблицы `books`
--
ALTER TABLE `books`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- Ограничения внешнего ключа сохраненных таблиц
--

--
-- Ограничения внешнего ключа таблицы `books`
--
ALTER TABLE `books`
  ADD CONSTRAINT `1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
