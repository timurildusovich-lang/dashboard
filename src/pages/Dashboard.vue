<script setup>
import { computed, ref } from 'vue'
import { useToast } from 'primevue/usetoast'
import AppShell from '../layouts/AppShell.vue'

/**
 * Главная (и единственная) страница дашборда.
 *
 * Важно:
 * - Данные здесь демо: генерируются детерминированно (seed) для стабильности UI.
 * - Все виджеты “питаются” от реактивных источников (`ref` / `computed`).
 * - Графики строятся через `vue-echarts`: в шаблон передаётся только `option`.
 */

const toast = useToast()

/**
 * Текущее выбранное “меню” (демо-навигация).
 * Роутера нет, поэтому просто показываем активный пункт в шапке и подсвечиваем в сайдбаре.
 */
const activeNav = ref('Пульс компании')

const aiAgents = ref([
    {
        id: 'pricing-agent',
        status: 'active',
        title: 'Pricing-agent',
        badge: 'РАБОТАЕТ',
        subtitle: 'Сбор цен по конкуренту “Золотое яблоко” бренда Tigi.',
        progress: 72,
        eta: '14 мин',
    },
])

const aiQuestion = ref('')

function setAiQuestion(v) {
    aiQuestion.value = String(v ?? '')
}

function askAgent() {
    const q = aiQuestion.value.trim()
    if (!q) return
    toast.add({
        severity: 'info',
        summary: 'AI-агент',
        detail: `Вопрос отправлен: ${q}`,
        life: 2500,
    })
    aiQuestion.value = ''
}

function upsertAgent(agent) {
    const idx = aiAgents.value.findIndex((a) => a.id === agent.id)
    if (idx === -1) {
        aiAgents.value.unshift(agent)
    } else {
        aiAgents.value[idx] = { ...aiAgents.value[idx], ...agent }
    }
}

function spawnPricingAgent() {
    upsertAgent({
        id: 'pricing-agent',
        status: 'active',
        title: 'Pricing-agent',
        badge: 'РАБОТАЕТ',
        subtitle: 'Повышение цены на 15% для проблемного SKU.',
        progress: 18,
        eta: '12 мин',
    })
    toast.add({
        severity: 'success',
        summary: 'AI-агенты',
        detail: 'Запущен Pricing-agent',
        life: 2000,
    })
}

function spawnSourcingAgent() {
    upsertAgent({
        id: 'sourcing-agent',
        status: 'active',
        title: 'Sourcing-agent',
        badge: 'РАБОТАЕТ',
        subtitle: 'Проверка наличия у местных поставщиков и сроков поставки.',
        progress: 9,
        eta: '18 мин',
    })
    toast.add({
        severity: 'success',
        summary: 'AI-агенты',
        detail: 'Запущен Sourcing-agent',
        life: 2000,
    })
}

/**
 * Структура пунктов сайдбара (группы/пункты).
 * Это UI-навигация, а не роутинг.
 */
const sidebarGroups = [
    {
        title: 'Мониторинг',
        items: [
            { label: 'Пульс компании', icon: 'pi pi-chart-line' },
            { label: 'Каналы', icon: 'pi pi-compass' },
            { label: 'РНП', icon: 'pi pi-bolt' },
        ],
    },
    {
        title: 'Управление',
        items: [
            { label: 'Цены', icon: 'pi pi-tag' },
            { label: 'Склад и закупки', icon: 'pi pi-box' },
            { label: 'Конкуренты', icon: 'pi pi-users' },
            { label: 'История действий', icon: 'pi pi-history' },
        ],
    },
    {
        title: 'Финансы',
        items: [
            { label: 'P&L', icon: 'pi pi-wallet' },
            { label: 'ДДС', icon: 'pi pi-receipt' },
        ],
    },
]

function selectNav(label) {
    activeNav.value = label
    toast.add({
        severity: 'info',
        summary: 'Меню',
        detail: `Открыто: ${label} (демо)`,
        life: 1600,
    })
}

const periodPreset = ref('month') // day | week | month | quarter | custom
const periodPresets = [
    { label: 'День', value: 'day' },
    { label: 'Неделя', value: 'week' },
    { label: 'Месяц', value: 'month' },
    { label: 'Квартал', value: 'quarter' },
    { label: 'Свой период', value: 'custom' },
]

/**
 * “Страницы” в этом проекте имитируются пунктами сайдбара.
 * Контент есть у “Пульс компании” и “Склад и закупки” (метрики склада); остальные пустые.
 * Учтён вариант с опечаткой “Пуль компании”.
 */
const isPulsePage = computed(
    () =>
        activeNav.value === 'Пульс компании' ||
        activeNav.value === 'Пуль компании',
)

/** Страница «Склад» в меню: «Склад и закупки». */
const isWarehousePage = computed(
    () => activeNav.value === 'Склад и закупки',
)

/**
 * Верхние метрики для «Склад и закупки» (фиксированные значения по ТЗ).
 */
const warehouseKpis = [
    {
        title: 'Заморожено на складе',
        value: '29,22 млн ₽',
        lines: ['Стоимость денег: 355 000 ₽ / месяц'],
        icon: 'pi pi-lock',
    },
    {
        title: 'Товар в пути',
        value: '15,89 млн ₽',
        icon: 'pi pi-truck',
    },
    {
        title: 'Дебиторка',
        value: '13,67 млн ₽',
        icon: 'pi pi-money-bill',
    },
    {
        title: 'GMROI',
        value: '1,66',
        lines: ['План: 2,0'],
        icon: 'pi pi-chart-bar',
    },
    {
        title: 'Оборачиваемость',
        value: '93 дня',
        lines: ['План: 90 дней'],
        icon: 'pi pi-sync',
    },
    {
        title: 'Cash to cash цикл',
        value: '124 дня',
        icon: 'pi pi-clock',
    },
]

function startOfDay(d) {
    const x = new Date(d)
    x.setHours(0, 0, 0, 0)
    return x
}

function addDays(d, days) {
    const x = new Date(d)
    x.setDate(x.getDate() + days)
    return x
}

function clampRange(a, b) {
    const from = startOfDay(a)
    const to = startOfDay(b)
    if (from <= to) return { from, to }
    return { from: to, to: from }
}

const today = startOfDay(new Date())
const fromDate = ref(addDays(today, -29))
const toDate = ref(today)

function applyPreset(preset) {
    periodPreset.value = preset
    const t = startOfDay(new Date())
    if (preset === 'day') {
        fromDate.value = t
        toDate.value = t
        return
    }
    if (preset === 'week') {
        fromDate.value = addDays(t, -6)
        toDate.value = t
        return
    }
    if (preset === 'month') {
        fromDate.value = addDays(t, -29)
        toDate.value = t
        return
    }
    if (preset === 'quarter') {
        fromDate.value = addDays(t, -89)
        toDate.value = t
        return
    }
}

function setPreset(v) {
    applyPreset(v)
}

function setFromDate(v) {
    const next = clampRange(v ?? fromDate.value, toDate.value)
    fromDate.value = next.from
    toDate.value = next.to
    periodPreset.value = 'custom'
}

function setToDate(v) {
    const next = clampRange(fromDate.value, v ?? toDate.value)
    fromDate.value = next.from
    toDate.value = next.to
    periodPreset.value = 'custom'
}

/**
 * Мини‑ГПСЧ с seed (mulberry32).
 * Используется, чтобы дашборд выглядел “как с данными”, но оставался повторяемым
 * (одни и те же значения при каждом перезапуске).
 */
function mulberry32(seed) {
    let a = seed >>> 0
    return () => {
        a |= 0
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

/** Seed фиксированный: UI стабилен между перезагрузками. */
const rng = mulberry32(42)
/** Случайный элемент массива (для демо-названий и т.п.). */
const pick = (arr) => arr[Math.floor(rng() * arr.length)]
/** Число в диапазоне \([min, max]\) с округлением до 2 знаков (для демо-метрик). */
const rand = (min, max) => Math.round((min + (max - min) * rng()) * 100) / 100

const rangeDays = computed(() => {
    const a = startOfDay(fromDate.value)
    const b = startOfDay(toDate.value)
    const ms = b.getTime() - a.getTime()
    return Math.max(1, Math.floor(ms / 86400000) + 1)
})

/**
 * KPI карточки.
 * Зависит от длины выбранного периода (`rangeDays`).
 */
const kpis = computed(() => {
    // Фиксированные значения “как в ТЗ” — без округления/compact.
    const formatRub = (v) =>
        new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
            maximumFractionDigits: 0,
        }).format(v)

    const formatPct = (v) => `${v >= 0 ? '+' : ''}${v}%`

    return [
        {
            title: 'Заказы',
            value: formatRub(36_712_098),
            icon: 'pi pi-shopping-cart',
            delta: formatPct(12),
        },
        {
            title: 'Выручка',
            value: formatRub(32_487_154),
            icon: 'pi pi-wallet',
            delta: formatPct(-11),
        },
        {
            title: 'Маржинальная прибыль',
            value: formatRub(4_578_912),
            icon: 'pi pi-percentage',
            delta: formatPct(6),
        },
        {
            title: 'SKU в наличии',
            value: '560 из 1240 (45%)',
            icon: 'pi pi-box',
            delta: formatPct(3),
        },
        {
            title: 'GMROI',
            value: '2,41%',
            icon: 'pi pi-chart-bar',
            delta: '+ 0.16%',
        },
    ]
})

/**
 * Подписи оси X для дневной динамики (дата формата ДД.ММ).
 * Вычисляется из выбранных дат `fromDate/toDate`.
 */
const daysLabels = computed(() => {
    const days = rangeDays.value
    const labels = []
    const start = startOfDay(fromDate.value)
    for (let i = 0; i < days; i++) {
        const d = addDays(start, i)
        labels.push(
            d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }),
        )
    }
    return labels
})

/**
 * Ряд выручки по дням.
 * Делается “живее” за счёт:
 * - недельной сезонности (синус)
 * - тренда
 * - шума
 */
const revenueSeries = computed(() => {
    const days = rangeDays.value
    const base = rand(18_000, 42_000)
    const trend = rand(-25, 55)
    const values = []
    for (let i = 0; i < days; i++) {
        const weekly = 1 + 0.15 * Math.sin((i / 7) * Math.PI * 2)
        const noise = rand(-2500, 2500)
        values.push(
            Math.max(
                0,
                Math.round(
                    (base + (trend * i) / Math.max(1, days - 1)) * weekly +
                        noise,
                ),
            ),
        )
    }
    return values
})

/**
 * Серии для “операционной прибыли”.
 * Опер. прибыль = выручка - переменные - постоянные - налоги.
 */
const variableCostsSeries = computed(() => {
    const rev = revenueSeries.value
    return rev.map((r, i) => {
        const ratio =
            0.58 + 0.06 * Math.sin((i / 9) * Math.PI * 2) + rand(-0.015, 0.015)
        return Math.max(0, Math.round(r * ratio))
    })
})

const fixedCostsSeries = computed(() => {
    const days = rangeDays.value
    const base = Math.round(rand(7200, 12500))
    return Array.from({ length: days }, (_, i) => {
        const drift = (rand(-18, 18) * i) / Math.max(1, days - 1)
        return Math.max(0, Math.round(base + drift + rand(-350, 350)))
    })
})

const taxesSeries = computed(() => {
    const rev = revenueSeries.value
    const varC = variableCostsSeries.value
    const fixedC = fixedCostsSeries.value
    return rev.map((r, i) => {
        const taxable = Math.max(0, r - (varC[i] ?? 0) - (fixedC[i] ?? 0))
        const taxRate = 0.09 + rand(-0.01, 0.01)
        // По требованию: “Налоги” увеличить примерно в 10 раз (демо-настройка).
        return Math.round(taxable * taxRate * 10)
    })
})

const operatingProfitSeries = computed(() => {
    const rev = revenueSeries.value
    const varC = variableCostsSeries.value
    const fixedC = fixedCostsSeries.value
    const tax = taxesSeries.value
    return rev.map((r, i) =>
        Math.round(r - (varC[i] ?? 0) - (fixedC[i] ?? 0) - (tax[i] ?? 0)),
    )
})

function formatRubAxis(v) {
    return new Intl.NumberFormat('ru-RU', {
        notation: 'compact',
        maximumFractionDigits: 1,
    }).format(v)
}

const operatingProfitDays = 7
const takeLast = (arr, n) => (arr.length <= n ? arr : arr.slice(arr.length - n))

/**
 * ECharts option: “Операционная прибыль”.
 * Показываем 5 столбчатых серий:
 * - “Выручка” и “Операционная прибыль” — вверх (положительные значения)
 * - “Переменные/Постоянные/Налоги” — вниз (отрицательные значения)
 */
const operatingProfitOption = computed(() => ({
    tooltip: { trigger: 'axis' },
    legend: { top: 0, left: 0 },
    grid: { left: 10, right: 10, top: 28, bottom: 10, containLabel: true },
    xAxis: {
        type: 'category',
        data: takeLast(daysLabels.value, operatingProfitDays),
        axisLabel: { color: '#6b7280' },
    },
    yAxis: {
        type: 'value',
        axisLabel: { color: '#6b7280', formatter: (v) => formatRubAxis(v) },
        splitLine: { lineStyle: { color: '#e5e7eb' } },
    },
    barCategoryGap: '25%',
    barGap: '30%',
    series: [
        {
            name: 'Выручка по дням',
            type: 'bar',
            data: takeLast(revenueSeries.value, operatingProfitDays),
            barWidth: 18,
            itemStyle: { borderRadius: [6, 6, 0, 0] },
        },
        {
            name: 'Переменные расходы по дням',
            type: 'bar',
            data: takeLast(variableCostsSeries.value, operatingProfitDays).map(
                (v) => -v,
            ),
            barWidth: 18,
            itemStyle: { borderRadius: [0, 0, 6, 6] },
        },
        {
            name: 'Постоянные расходы по дням',
            type: 'bar',
            data: takeLast(fixedCostsSeries.value, operatingProfitDays).map(
                (v) => -v,
            ),
            barWidth: 18,
            itemStyle: { borderRadius: [0, 0, 6, 6] },
        },
        {
            name: 'Налоги',
            type: 'bar',
            data: takeLast(taxesSeries.value, operatingProfitDays).map(
                (v) => -v,
            ),
            barWidth: 18,
            itemStyle: { borderRadius: [0, 0, 6, 6] },
        },
        {
            name: 'Операционная прибыль',
            type: 'bar',
            data: takeLast(operatingProfitSeries.value, operatingProfitDays),
            barWidth: 18,
            itemStyle: { color: '#22c55e', borderRadius: [6, 6, 0, 0] },
        },
    ],
}))

function formatRubCompact(v) {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        notation: 'compact',
        maximumFractionDigits: 2,
    }).format(v)
}

const channelPieOption = computed(() => {
    const rows = [
        {
            name: 'Wildberries',
            sharePct: 42,
            deltaPct: 14,
            revenue: 5_950_000,
            profit: 1_620_000,
        },
        {
            name: 'Ozon',
            sharePct: 24,
            deltaPct: -14,
            revenue: 3_470_000,
            profit: 960_000,
        },
        {
            name: 'Яндекс.Маркет',
            sharePct: 12,
            deltaPct: 13,
            revenue: 1_740_000,
            profit: 510_000,
        },
        {
            name: 'Сайты',
            sharePct: 22,
            deltaPct: -12,
            revenue: 3_120_000,
            profit: 1_140_000,
        },
    ]

    const title = 'Выручка'

    const colors = ['#8B5CF6', '#3B82F6', '#F59E0B', '#10B981'] // как на скрине: фиолетовый/синий/оранжевый/зелёный

    return {
        color: colors,
        tooltip: {
            trigger: 'item',
            formatter: (p) => {
                const rub = p?.data?.rub ?? 0
                const delta = p?.data?.deltaPct ?? 0
                const deltaStr = `${delta >= 0 ? '+' : ''}${delta}%`
                return `${p.name}<br/>${title}: ${formatRubCompact(rub)}<br/>Доля: ${p.percent}%<br/>Δ: ${deltaStr}`
            },
        },
        legend: {
            bottom: 0,
            left: 'center',
            textStyle: { color: '#334155' },
        },
        series: [
            {
                type: 'pie',
                radius: ['45%', '72%'],
                center: ['50%', '45%'],
                avoidLabelOverlap: true,
                itemStyle: {
                    borderRadius: 10,
                    borderColor: '#fff',
                    borderWidth: 2,
                },
                label: {
                    show: true,
                    formatter: (p) => `${p.name}\n${p.percent}%`,
                    fontSize: 12,
                    color: '#0f172a',
                },
                labelLine: { length: 10, length2: 8 },
                data: rows.map((r) => ({
                    name: r.name,
                    value: r.sharePct, // чтобы проценты совпадали с заданными 42/24/12/22
                    rub: r.revenue,
                    deltaPct: r.deltaPct,
                })),
            },
        ],
    }
})

const topSkuPeriod = computed(() => [
    {
        code: 'DSD-341',
        name: 'Shampoo DSD 3.4.1',
        revenue: 2_145_980,
        profit: 418_220,
        margin: 19.5,
        fbs: 1200,
        fbo: 3100,
        days: 12,
    },
    {
        code: 'KRSK-PR',
        name: 'Kraski PRO Color',
        revenue: 1_874_500,
        profit: 286_110,
        margin: 15.3,
        fbs: 0,
        fbo: 800,
        days: 58,
    },
    {
        code: 'TIGI-BED',
        name: 'Tigi Bed Head',
        revenue: 1_532_140,
        profit: 244_880,
        margin: 16.0,
        fbs: 800,
        fbo: 1400,
        days: 77,
    },
    {
        code: 'GOLD-PRO',
        name: 'Gold Pro Serum',
        revenue: 1_198_700,
        profit: 164_030,
        margin: 13.7,
        fbs: 2700,
        fbo: 4200,
        days: 91,
    },
    {
        code: 'PULSE-B',
        name: 'Pulse Band',
        revenue: 982_320,
        profit: 192_540,
        margin: 19.6,
        fbs: 5400,
        fbo: 12000,
        days: 110,
    },
    {
        code: 'AERO-PODS',
        name: 'AeroPods 2',
        revenue: 905_430,
        profit: 165_220,
        margin: 18.3,
        fbs: 3200,
        fbo: 7600,
        days: 44,
    },
    {
        code: 'NORD-JKT',
        name: 'Nord Jacket',
        revenue: 842_910,
        profit: 121_400,
        margin: 14.4,
        fbs: 1800,
        fbo: 3900,
        days: 60,
    },
    {
        code: 'HOME-LAMP',
        name: 'HomeLamp Smart',
        revenue: 790_050,
        profit: 138_770,
        margin: 17.6,
        fbs: 2500,
        fbo: 5100,
        days: 96,
    },
])

/**
 * Демо-уведомление (PrimeVue Toast).
 * Вызывается кнопкой “Обновить”, чтобы показать пример UI-реакции.
 */
function notify() {
    toast.add({
        severity: 'info',
        summary: 'Сгенерировано',
        detail: 'Данные обновлены (демо)',
        life: 2500,
    })
}
</script>

<template>
    <div class="min-h-full bg-slate-100 text-slate-900">
        <Toast />

        <AppShell
            :activeNav="activeNav"
            :sidebarGroups="sidebarGroups"
            :onSelectNav="selectNav"
            :periodPresetValue="periodPreset"
            :periodPresets="periodPresets"
            :onPeriodPresetChange="setPreset"
            :fromDateValue="fromDate"
            :toDateValue="toDate"
            :onFromDateChange="setFromDate"
            :onToDateChange="setToDate"
            :onRefresh="notify"
            :aiAgents="aiAgents"
            :aiQuestionValue="aiQuestion"
            :onAiQuestionChange="setAiQuestion"
            :onAskAgent="askAgent"
        >
            <template v-if="isPulsePage">
                <div
                    class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
                >
                    <Card
                        v-for="kpi in kpis"
                        :key="kpi.title"
                        class="shadow-sm"
                    >
                        <template #content>
                            <div class="flex items-start justify-between gap-3">
                                <div>
                                    <div class="text-xs text-slate-500">
                                        {{ kpi.title }}
                                    </div>
                                    <div
                                        class="mt-1 text-lg font-semibold tracking-tight"
                                    >
                                        {{ kpi.value }}
                                    </div>
                                    <div
                                        v-if="kpi.delta"
                                        class="mt-2 inline-flex items-center gap-2 text-[10px]"
                                    >
                                        <Tag
                                            :value="kpi.delta"
                                            :severity="
                                                kpi.delta.startsWith('+')
                                                    ? 'success'
                                                    : 'danger'
                                            "
                                            class="!text-[11px] !px-1 !py-0"
                                        />
                                    </div>
                                </div>
                                <div
                                    class="grid size-10 place-items-center rounded-xl bg-slate-900/5 text-slate-900"
                                >
                                    <i :class="kpi.icon" class="text-lg" />
                                </div>
                            </div>
                        </template>
                    </Card>
                </div>

                <div class="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
                    <Card class="xl:col-span-2 shadow-sm">
                        <template #title>
                            <div class="flex items-center justify-between">
                                <div class="text-base font-semibold">
                                    Операционная прибыль
                                </div>
                                <div class="text-xs text-slate-500">7 дн.</div>
                            </div>
                        </template>
                        <template #content>
                            <div class="h-[320px]">
                                <VChart
                                    :option="operatingProfitOption"
                                    autoresize
                                />
                            </div>
                        </template>
                    </Card>

                    <Card class="shadow-sm">
                        <template #title>
                            <div class="text-base font-semibold">
                                Карта каналов
                            </div>
                        </template>
                        <template #content>
                            <div class="h-[320px]">
                                <VChart :option="channelPieOption" autoresize />
                            </div>
                        </template>
                    </Card>
                </div>

                <div class="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
                    <!-- ТОП SKU периода -->
                    <Card class="shadow-sm xl:col-span-2">
                        <template #title>
                            <div class="text-base font-semibold">
                                ТОП SKU периода
                            </div>
                        </template>
                        <template #content>
                            <DataTable
                                :value="topSkuPeriod"
                                size="small"
                                stripedRows
                                rowHover
                                class="topsku-table"
                            >
                                <Column field="name" header="Название" />
                                <Column header="Выручка">
                                    <template #body="{ data }">
                                        {{
                                            data.revenue.toLocaleString('ru-RU')
                                        }}
                                        ₽
                                    </template>
                                </Column>
                                <Column header="Прибыль">
                                    <template #body="{ data }">
                                        {{
                                            data.profit.toLocaleString('ru-RU')
                                        }}
                                        ₽
                                    </template>
                                </Column>
                                <Column header="Маржа">
                                    <template #body="{ data }">
                                        {{
                                            data.margin
                                                .toFixed(1)
                                                .replace('.', ',')
                                        }}%
                                    </template>
                                </Column>
                                <Column header="Остаток FBS">
                                    <template #body="{ data }">
                                        {{ data.fbs }}
                                    </template>
                                </Column>
                                <Column header="Остаток FBO">
                                    <template #body="{ data }">
                                        {{ data.fbo }}
                                    </template>
                                </Column>
                                <Column header="Хватит на дней">
                                    <template #body="{ data }">
                                        <Tag
                                            :value="String(data.days)"
                                            :severity="
                                                data.days <= 60
                                                    ? 'danger'
                                                    : data.days <= 90
                                                      ? 'warn'
                                                      : 'success'
                                            "
                                        />
                                    </template>
                                </Column>
                            </DataTable>
                        </template>
                    </Card>

                    <!-- Важные уведомления -->
                    <Card class="shadow-sm xl:col-span-1">
                        <template #title>
                            <div class="flex items-center gap-3">
                                <div class="flex items-center gap-2">
                                    <i
                                        class="pi pi-map-marker text-slate-500"
                                    />
                                    <div class="text-base font-semibold">
                                        Уведомления
                                    </div>
                                </div>
                                <Tag
                                    value="Суммарные потери − 431K/нед"
                                    severity="danger"
                                />
                            </div>
                        </template>
                        <template #content>
                            <div class="space-y-3">
                                <div class="rounded-xl bg-slate-50 p-3">
                                    <div class="flex gap-3">
                                        <div
                                            class="w-1 rounded-full bg-red-500"
                                        />
                                        <div class="flex-1">
                                            <div
                                                class="flex items-start justify-between gap-3"
                                            >
                                                <div>
                                                    <div
                                                        class="flex items-center gap-2"
                                                    >
                                                        <div
                                                            class="grid size-7 place-items-center rounded-lg bg-red-100 text-red-600"
                                                        >
                                                            <i
                                                                class="pi pi-exclamation-triangle text-sm"
                                                            />
                                                        </div>
                                                        <div
                                                            class="text-sm font-semibold text-slate-900"
                                                        >
                                                            Остатки «DSD 3.4.1»
                                                            закончатся через 3
                                                            дня
                                                        </div>
                                                    </div>
                                                    <div
                                                        class="mt-1 text-xs text-slate-600"
                                                    >
                                                        Потери 420K/нед
                                                    </div>
                                                </div>
                                                <div
                                                    class="text-sm font-semibold text-red-500"
                                                >
                                                    −420K/нед
                                                </div>
                                            </div>

                                            <div
                                                class="mt-3 flex flex-nowrap gap-2"
                                            >
                                                <Button
                                                    label="Повысить цену на 15%"
                                                    severity="primary"
                                                    size="small"
                                                    class="whitespace-nowrap"
                                                    @click="spawnPricingAgent"
                                                />
                                                <Button
                                                    label="Проверить наличие"
                                                    severity="secondary"
                                                    size="small"
                                                    class="whitespace-nowrap"
                                                    @click="spawnSourcingAgent"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="rounded-xl bg-slate-50 p-3">
                                    <div class="flex gap-3">
                                        <div
                                            class="w-1 rounded-full bg-amber-500"
                                        />
                                        <div class="flex-1">
                                            <div
                                                class="flex items-start justify-between gap-3"
                                            >
                                                <div>
                                                    <div
                                                        class="flex items-center gap-2"
                                                    >
                                                        <div
                                                            class="grid size-7 place-items-center rounded-lg bg-amber-100 text-amber-700"
                                                        >
                                                            <i
                                                                class="pi pi-info-circle text-sm"
                                                            />
                                                        </div>
                                                        <div
                                                            class="text-sm font-semibold text-slate-900"
                                                        >
                                                            ДРР сайта gold.pro
                                                            превышает 25%
                                                        </div>
                                                    </div>
                                                    <div
                                                        class="mt-1 text-xs text-slate-600"
                                                    >
                                                        Необходимо
                                                        проанализировать цены и
                                                        конкурентов. Падение CR
                                                        на 4% в среднем по
                                                        карточкам
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="rounded-xl bg-slate-50 p-3">
                                    <div class="flex gap-3">
                                        <div
                                            class="w-1 rounded-full bg-red-500"
                                        />
                                        <div class="flex-1">
                                            <div
                                                class="flex items-start justify-between gap-3"
                                            >
                                                <div>
                                                    <div
                                                        class="flex items-center gap-2"
                                                    >
                                                        <div
                                                            class="grid size-7 place-items-center rounded-lg bg-red-100 text-red-600"
                                                        >
                                                            <i
                                                                class="pi pi-exclamation-triangle text-sm"
                                                            />
                                                        </div>
                                                        <div
                                                            class="text-sm font-semibold text-slate-900"
                                                        >
                                                            % отказов по
                                                            kraski.pro вырос до
                                                            55%
                                                        </div>
                                                    </div>
                                                    <div
                                                        class="mt-1 text-xs text-slate-600"
                                                    >
                                                        Более 80% ассортимента
                                                        нет в наличии.
                                                        Рекомендуется отключить
                                                        рекламу
                                                    </div>
                                                </div>
                                                <div
                                                    class="text-sm font-semibold text-red-500"
                                                >
                                                    −11K/нед
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </template>
                    </Card>
                </div>

                <!-- блоки "Активность по часам" и "События" удалены -->

                <!-- блок "Топ товаров" убран: заменён на "ТОП SKU недели" -->
            </template>

            <template v-else-if="isWarehousePage">
                <div
                    class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
                >
                    <Card
                        v-for="kpi in warehouseKpis"
                        :key="kpi.title"
                        class="shadow-sm"
                    >
                        <template #content>
                            <div class="flex items-start justify-between gap-3">
                                <div>
                                    <div class="text-xs text-slate-500">
                                        {{ kpi.title }}
                                    </div>
                                    <div
                                        class="mt-1 text-lg font-semibold tracking-tight"
                                    >
                                        {{ kpi.value }}
                                    </div>
                                    <div
                                        v-if="kpi.lines?.length"
                                        class="mt-2 space-y-0.5 text-xs text-slate-600"
                                    >
                                        <div
                                            v-for="line in kpi.lines"
                                            :key="line"
                                        >
                                            {{ line }}
                                        </div>
                                    </div>
                                </div>
                                <div
                                    class="grid size-10 place-items-center rounded-xl bg-slate-900/5 text-slate-900"
                                >
                                    <i :class="kpi.icon" class="text-lg" />
                                </div>
                            </div>
                        </template>
                    </Card>
                </div>
            </template>
        </AppShell>
    </div>
</template>

<style scoped>
.topsku-table :deep(.p-datatable-thead > tr > th) {
    background: rgb(241 245 249);
    color: rgb(15 23 42);
    font-weight: 700;
    border-color: rgb(226 232 240);
}

.topsku-table :deep(.p-datatable-tbody > tr > td) {
    border-color: rgb(226 232 240);
}

.topsku-table :deep(.p-datatable-tbody > tr:hover) {
    background: rgb(241 245 249);
}
</style>
