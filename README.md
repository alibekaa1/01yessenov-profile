# 01Yessenov — Student Profile App

Одностраничное SPA для просмотра профиля студента школы 01Yessenov.

## Структура проекта

```
profile-app/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── auth.js     # логин / логаут / JWT
│   ├── api.js      # GraphQL запросы
│   ├── charts.js   # SVG графики
│   └── ui.js       # отрисовка UI
└── README.md
```

## Запуск локально

### Вариант 1 — VS Code Live Server
1. Установи расширение **Live Server** в VS Code
2. Открой папку `profile-app/`
3. Правой кнопкой на `index.html` → **Open with Live Server**

### Вариант 2 — Python HTTP Server
```bash
cd profile-app
python3 -m http.server 8080
# открой http://localhost:8080
```

### Вариант 3 — Node.js
```bash
npx serve profile-app
```

