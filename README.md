# Портфоліо — Anastasiia Lukach

Статичний сайт: чистий HTML + CSS + JS. Без збірки, без фреймворків, без підписок.

## Структура

```
index.html      — розмітка всіх секцій (Hero, Projects, About/Resume, Contact)
css/style.css   — стилі. Кольори, шрифти, радіуси — на початку файлу в :root
js/main.js      — інтеракції; фрази маскота й випадкові факти — в об'єкті TEXT на початку
assets/         — сюди класти свої зображення
```

## Як подивитись локально

Просто відкрий `index.html` у браузері (подвійний клік).

## Як змінити

- **Тексти** → прямо в `index.html` (сайт англійською).
- **Email** → `index.html`, шукай `hello@example.com` (2 місця в кнопці).
- **Соцмережі** → `index.html`, блок `class="socials"` — заміни `href="#"`.
- **Кольори** → `css/style.css`, змінна `--accent` (головний акцент), сірі — `--grey-1…4`, `--ink`, `--bg`.
- **Зображення проєктів** → поклади файл у `assets/` і заміни вміст `.project-cover` на `<img src="assets/назва.jpg" alt="...">`.

## Безкоштовний хостинг на GitHub Pages

1. Завантаж ці файли в репозиторій на GitHub.
2. Settings → Pages → Source: **Deploy from a branch** → Branch: `main`, папка `/ (root)` → Save.
3. За 1–2 хвилини сайт буде доступний за адресою `https://<username>.github.io/<repo>/`.
   Якщо назвати репозиторій `<username>.github.io`, адреса буде просто `https://<username>.github.io/`.

Власний домен (опційно) — Settings → Pages → Custom domain.
