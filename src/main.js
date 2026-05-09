import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

/**
 * Точка входа приложения.
 *
 * Здесь:
 * - подключаем PrimeVue и тему (preset)
 * - регистрируем сервис уведомлений (ToastService)
 * - регистрируем используемые PrimeVue компоненты глобально
 * - подключаем ECharts через `vue-echarts` и включаем только нужные модули ECharts
 *   (tree-shaking: меньше бандл, чем импорт “всего echarts”).
 */

import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'
import ToastService from 'primevue/toastservice'

import Button from 'primevue/button'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Avatar from 'primevue/avatar'
import Toast from 'primevue/toast'
import Timeline from 'primevue/timeline'
import ProgressBar from 'primevue/progressbar'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import SelectButton from 'primevue/selectbutton'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'

import 'primeicons/primeicons.css'

import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import {
  DatasetComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
} from 'echarts/components'

/**
 * ECharts модульная сборка:
 * перечисляем рендерер/компоненты/типы графиков, которые реально используются на дашборде.
 * Если добавишь новый тип графика — не забудь добавить его сюда.
 */
use([
  CanvasRenderer,
  DatasetComponent,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  LineChart,
  BarChart,
  PieChart,
])

createApp(App)
  .use(PrimeVue, {
    ripple: true,
    theme: {
      preset: Aura,
    },
  })
  .use(ToastService)
  /**
   * Глобальная регистрация компонентов PrimeVue.
   * Это упрощает шаблоны (можно писать `<Card />`, `<Button />` без локальных импортов).
   */
  .component('Button', Button)
  .component('Card', Card)
  .component('DataTable', DataTable)
  .component('Column', Column)
  .component('Tag', Tag)
  .component('Avatar', Avatar)
  .component('Toast', Toast)
  .component('Timeline', Timeline)
  .component('ProgressBar', ProgressBar)
  .component('Select', Select)
  .component('DatePicker', DatePicker)
  .component('SelectButton', SelectButton)
  .component('InputText', InputText)
  .component('Textarea', Textarea)
  /** ECharts компонент-обёртка. Использование: `<VChart :option="..." autoresize />` */
  .component('VChart', VChart)
  .mount('#app')
