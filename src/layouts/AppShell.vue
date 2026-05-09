<script setup>
/**
 * AppShell — “сквозная” оболочка приложения.
 *
 * Здесь живут:
 * - левый сайдбар (навигация)
 * - верхняя шапка (контекст/фильтры/кнопки)
 * - подвал (мета-информация)
 *
 * Центральный контент передаётся через default slot.
 */

defineProps({
  activeNav: { type: String, required: true },
  sidebarGroups: { type: Array, required: true },
  onSelectNav: { type: Function, required: true },
  periodPresetValue: { type: String, required: true },
  periodPresets: { type: Array, required: true },
  onPeriodPresetChange: { type: Function, required: true },
  fromDateValue: { type: Date, required: true },
  toDateValue: { type: Date, required: true },
  onFromDateChange: { type: Function, required: true },
  onToDateChange: { type: Function, required: true },
  onRefresh: { type: Function, required: true },

  aiAgents: { type: Array, required: true },
  aiQuestionValue: { type: String, required: true },
  onAiQuestionChange: { type: Function, required: true },
  onAskAgent: { type: Function, required: true },
})
</script>

<template>
  <div class="flex min-h-full w-full">
    <!-- Sidebar -->
    <aside class="w-[280px] shrink-0 bg-slate-950 text-slate-100">
      <div class="flex h-16 items-center gap-3 border-b border-white/10 px-4">
        <div class="grid size-10 place-items-center rounded-xl bg-white/10 text-white">
          <i class="pi pi-chart-pie text-lg" />
        </div>
        <div class="leading-tight">
          <div class="text-sm font-semibold text-white">Demo Dashboard</div>
          <div class="text-xs text-slate-300">внутренний портал</div>
        </div>
      </div>

      <nav class="px-2 py-4">
        <div v-for="group in sidebarGroups" :key="group.title" class="mb-5">
          <div class="px-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {{ group.title }}
          </div>
          <div class="mt-2 space-y-1">
            <button
              v-for="item in group.items"
              :key="item.label"
              type="button"
              class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition"
              :class="
                activeNav === item.label ? 'bg-white/10 text-white' : 'text-slate-200 hover:bg-white/5 hover:text-white'
              "
              @click="onSelectNav(item.label)"
            >
              <i :class="item.icon" class="text-sm text-slate-300" />
              <span class="flex-1">{{ item.label }}</span>
            </button>
          </div>
        </div>
      </nav>
    </aside>

    <!-- Content column -->
    <div class="min-w-0 flex-1">
      <!-- Header (сквозной) -->
      <header class="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur">
        <div class="px-4 py-3">
          <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div class="leading-tight">
              <div class="text-xl font-semibold text-slate-900 md:text-2xl">{{ activeNav }}</div>
            </div>

            <div class="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
              <div class="w-full md:w-[520px]">
                <SelectButton
                  :modelValue="periodPresetValue"
                  :options="periodPresets"
                  optionLabel="label"
                  optionValue="value"
                  aria-label="Выбор периода"
                  class="w-full"
                  @update:modelValue="onPeriodPresetChange"
                />
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <div class="text-xs text-slate-500">от</div>
                <DatePicker
                  :modelValue="fromDateValue"
                  dateFormat="dd.mm.yy"
                  showIcon
                  class="w-40"
                  @update:modelValue="onFromDateChange"
                />

                <div class="text-xs text-slate-500">до</div>
                <DatePicker
                  :modelValue="toDateValue"
                  dateFormat="dd.mm.yy"
                  showIcon
                  class="w-40"
                  @update:modelValue="onToDateChange"
                />
              </div>

              <Button label="Обновить" icon="pi pi-refresh" severity="success" @click="onRefresh" />
            </div>
          </div>
        </div>
      </header>

      <div class="flex min-h-[calc(100vh-4rem)] flex-col">
        <!-- Main -->
        <main class="flex-1 px-4 py-6">
          <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div class="xl:col-span-10">
              <slot />
            </div>

            <aside class="sticky top-20 self-start xl:col-span-2 border-l border-slate-200 pl-4">
              <div class="flex h-[calc(100vh-6rem)] flex-col">
                <div class="flex-1 overflow-y-auto">
                  <Card class="shadow-sm">
                    <template #title>
                      <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                          <i class="pi pi-home text-slate-500" />
                          <span class="text-base font-semibold">AI-агенты</span>
                        </div>
                      </div>
                    </template>

                    <template #content>
                      <div class="space-y-3">
                        <div
                          v-for="agent in aiAgents"
                          :key="agent.id"
                          class="rounded-xl border border-slate-200 bg-white p-3"
                        >
                          <div class="flex items-start justify-between gap-2">
                            <div class="min-w-0">
                              <div class="flex items-center gap-2">
                                <span
                                  class="mt-0.5 inline-block size-2 shrink-0 rounded-full"
                                  :class="agent.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300'"
                                />
                                <div class="truncate text-sm font-semibold text-slate-900">
                                  {{ agent.title }}
                                </div>
                              </div>
                              <div class="mt-1 text-xs text-slate-600">
                                {{ agent.subtitle }}
                              </div>
                            </div>
                          </div>

                          <div class="mt-3 flex items-center justify-between gap-3 text-xs text-slate-500">
                            <div class="flex-1">
                              <ProgressBar :value="agent.progress" :showValue="false" />
                            </div>
                            <div class="shrink-0">{{ agent.progress }}%</div>
                            <div class="shrink-0">·</div>
                            <div class="shrink-0">{{ agent.eta }}</div>
                          </div>
                        </div>
                      </div>
                    </template>
                  </Card>
                </div>

                <div class="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 shadow-sm">
                  <div class="relative">
                    <Textarea
                      :modelValue="aiQuestionValue"
                      placeholder="Задай вопрос агенту"
                      autoResize
                      rows="3"
                      class="w-full pr-11 pb-9"
                      @update:modelValue="onAiQuestionChange"
                    />
                    <div class="absolute bottom-2 right-2 z-10 -translate-y-[10px]">
                      <Button
                        icon="pi pi-send"
                        severity="success"
                        size="small"
                        class="!h-8 !w-8 !p-0"
                        @click="onAskAgent"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </main>

        <!-- Footer (сквозной) -->
        <footer class="border-t border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
          <div class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>Demo Dashboard · PrimeVue / ECharts / Tailwind</div>
            <div class="text-slate-400">Данные демонстрационные · без роутинга</div>
          </div>
        </footer>
      </div>
    </div>
  </div>
</template>

