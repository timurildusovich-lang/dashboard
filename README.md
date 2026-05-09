## Demo Dashboard (Vue + PrimeVue + ECharts + Tailwind)

Одностраничный демо‑дашборд со “случайными” виджетами и графиками. Цель проекта — показать быстрый старт на стеке:

- **Vue 3** (Composition API, SFC, `<script setup>`)
- **PrimeVue** (UI-компоненты)
- **PrimeIcons** (иконки)
- **Apache ECharts** через **`vue-echarts`** (графики)
- **Tailwind CSS v4** (утилитарная вёрстка)

### Быстрый старт

```bash
cd prime-echarts-dashboard
npm install
npm run dev
```

Если `http://localhost:5173` не открывается на Windows, попробуй `http://127.0.0.1:5173/`.

### Архитектура и “точки входа”

- **Приложение**
  - `src/main.js` — создание app, глобальная регистрация PrimeVue/Toast/ECharts-компонентов.
  - `src/App.vue` — корневой компонент, рендерит страницу `Dashboard`.

- **Страница (фактически весь UI)**
  - `src/pages/Dashboard.vue` — единственная страница дашборда, содержит все виджеты и демо‑данные.

- **Стили**
  - `src/style.css` — подключение Tailwind через `@import 'tailwindcss';` + базовые правила (высота, margin).
  - `tailwind.config.js` — пути сканирования классов Tailwind.
  - `postcss.config.js` — PostCSS плагины (`@tailwindcss/postcss`, `autoprefixer`).

### Роутинг

**Роутинга нет.** Это SPA с одной страницей: `App.vue → Dashboard.vue`.

Если нужен `vue-router`, добавляется стандартно:
- поставить `vue-router`
- создать `src/router/index.js`
- заменить `App.vue` на `<RouterView />`
- зарегистрировать роутер в `src/main.js`

### Какие библиотеки где используются

#### Vue
- **Где подключено**: `src/main.js` (`createApp`).
- **Где используется**: `src/pages/Dashboard.vue`
  - `ref` — `timeRange` (текущий период)
  - `computed` — KPI, серии/опции графиков, таблица, события

#### PrimeVue
- **Где подключено**: `src/main.js`
  - `.use(PrimeVue, { ripple: true, theme: { preset: Aura } })`
  - `.use(ToastService)` для уведомлений
  - глобальная регистрация компонентов: `Button`, `Card`, `DataTable`, `Column`, `Tag`, `Menubar`, `Toast`, `Timeline`, `ProgressBar`, `Select`

#### PrimeIcons
- **Где подключено**: `src/main.js` (`import 'primeicons/primeicons.css'`)
- **Где используется**: `src/pages/Dashboard.vue` — классы вида `pi pi-refresh`, `pi pi-wallet` и т.д.

#### ECharts + vue-echarts
- **Где подключено**:
  - `src/main.js`: регистрируется компонент `VChart` (из `vue-echarts`)
  - `src/main.js`: делается `use([...])` для нужных частей ECharts (рендерер, компоненты, типы графиков)
- **Где используется**:
  - `src/pages/Dashboard.vue`:
    - `<VChart :option="lineRevenueOption" autoresize />`
    - `<VChart :option="pieChannelsOption" autoresize />`
    - `<VChart :option="barOrdersOption" autoresize />`
    - `<VChart :option="radarQualityOption" autoresize />`
    - `<VChart :option="heatmapOption" autoresize />`

### Виджеты (минимум 6) и какие данные куда передаются

Все данные — демо, генерируются детерминированно (seed) внутри `Dashboard.vue`.

#### 1) KPI карточки (4 штуки)
- **UI**: `<Card v-for="kpi in kpis">`, внутри `<Tag>`
- **Данные**:
  - `kpis` — `computed`, зависит от `timeRange`
- **Параметры/props**:
  - `Card`: `v-for`, `:key="kpi.title"`
  - `Tag`: `:value="kpi.delta"`, `:severity="..."` (success/danger)

#### 2) Фильтр периода
- **UI**: `<Select v-model="timeRange" :options="timeRanges" optionLabel="label" />`
- **Данные**:
  - `timeRange: ref({ label, value })`
  - `timeRanges: Array<{label,value}>`
- **Эффект**: изменение `timeRange` пересчитывает `kpis`, `daysLabels`, `revenueSeries` и опции графика выручки.

#### 3) График “Выручка по дням” (Line)
- **UI**: `<VChart :option="lineRevenueOption" autoresize />`
- **Данные**:
  - `lineRevenueOption` — `computed`, использует `daysLabels` и `revenueSeries`
- **Передача**: `option` — главный prop для ECharts (конфиг).

#### 4) График “Каналы трафика” (Pie)
- **UI**: `<VChart :option="pieChannelsOption" autoresize />`
- **Данные**: `pieChannelsOption` — `computed`, генерирует `series[0].data`.

#### 5) График “Заказы по категориям” (Bar)
- **UI**: `<VChart :option="barOrdersOption" autoresize />`
- **Данные**: `barOrdersOption` — `computed`, категории фиксированные, значения случайные.

#### 6) График “Качество сервиса” (Radar)
- **UI**: `<VChart :option="radarQualityOption" autoresize />`
- **Данные**: `radarQualityOption` — `computed`, индикаторы фиксированы, значения случайные.

#### 7) График “Активность по часам” (Heatmap)
- **UI**: `<VChart :option="heatmapOption" autoresize />`
- **Данные**: `heatmapOption` — `computed`, генерирует матрицу `data: [hourIndex, dayIndex, value]`.

#### 8) OKR прогресс (ProgressBar)
- **UI**: `v-for="row in okr"` + `<ProgressBar :value="row.value" :showValue="false" />`
- **Данные**: `okr` — `computed` массив целей.

#### 9) События (Timeline)
- **UI**: `<Timeline :value="events" ...>` + слоты `#marker`, `#content`
- **Данные**: `events` — `computed` массив событий.
- **Передача**: `:value="events"` (PrimeVue Timeline ожидает массив элементов).

#### 10) Таблица “Топ товаров” (DataTable)
- **UI**: `<DataTable :value="topProducts" ...>` + `<Column ...>` + кастомный `#body`
- **Данные**: `topProducts` — `computed` массив строк `{ name, sales, revenue, stock, status }`.
- **Передача**:
  - `DataTable`: `:value="topProducts"`
  - `Column`: `field`, `header`
  - `Tag` в слоте: `:value="statusLabel(data.status)"`, `:severity="statusSeverity(data.status)"`

### Как посмотреть “вызовы компонентов” и props в рантайме

Рекомендуется **Vue Devtools**:
- вкладка **Components** → выбрать компонент → справа **Props/State/Emits/Slots**.

### Где менять/расширять дашборд

- **Добавить виджет**: `src/pages/Dashboard.vue` → вставить новый `<Card>`/блок в сетку.
- **Подключить новый тип графика ECharts**: `src/main.js` → добавить нужный chart/component в `use([...])`.
- **Перевести на реальные данные**:
  - заменить генераторы `rand/pick` на запросы к API
  - вынести “слой данных” в `src/services/*` или `src/stores/*` (Pinia), если понадобится состояние между страницами.
