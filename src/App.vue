<template>
  <div class="layout">
    <header class="top-bar">
      <div class="brand">
        <span class="brand-dot" />
        <div>
          <h1>AI 问数</h1>
          <p class="sub">演示 · 选案例填问句，点查询后生成分析</p>
        </div>
      </div>
    </header>

    <main class="main">
      <!-- 紧凑：案例 + 输入 -->
      <section class="toolbar card-compact">
        <div class="toolbar-row">
          <span class="toolbar-label">案例</span>
          <div class="case-chips">
            <button
              v-for="c in demoCases"
              :key="c.id"
              type="button"
              class="case-chip"
              :class="{ active: highlightedCaseId === c.id }"
              @click="fillCase(c)"
            >
              {{ c.shortTitle }}
            </button>
          </div>
        </div>
        <div class="toolbar-row query-row">
          <label class="toolbar-label" for="q">查询</label>
          <input
            id="q"
            v-model="customQuery"
            type="text"
            placeholder="点击上方案例填入，或自填问题后点「查询」"
            @keyup.enter="runQuery"
          />
          <button type="button" class="btn-primary" :disabled="isThinking" @click="runQuery">
            {{ isThinking ? '…' : '查询' }}
          </button>
        </div>
      </section>

      <!-- 思考中 -->
      <section v-if="isThinking" class="card thinking-card">
        <div class="thinking-inner">
          <div class="thinking-pulse" aria-hidden="true" />
          <div class="thinking-copy">
            <p class="thinking-title">思考中</p>
            <p class="thinking-step">{{ thinkingStepText }}</p>
            <div class="thinking-dots" aria-hidden="true">
              <span /><span /><span />
            </div>
          </div>
        </div>
      </section>

      <!-- 结果区：仅查询后出现 -->
      <template v-else-if="resultCase">
        <section class="card q-strip">
          <span class="q-label">当前查询</span>
          <span class="q-val">{{ displayQuery }}</span>
        </section>

        <section class="card narrative-block">
          <h3 class="block-title"><span class="icon">📋</span> 数据说明</h3>
          <p class="narrative">{{ resultCase.narrative }}</p>
        </section>

        <section v-if="resultCase.kpis?.length" class="kpi-grid">
          <div v-for="(k, i) in resultCase.kpis" :key="i" class="kpi-card">
            <div class="kpi-label">{{ k.label }}</div>
            <div class="kpi-value">
              {{ k.value }}<span v-if="k.unit" class="kpi-unit">{{ k.unit }}</span>
            </div>
            <div class="kpi-meta">
              <span>{{ k.hint }}</span>
              <span v-if="k.trend" class="kpi-trend">{{ k.trend }}</span>
            </div>
          </div>
        </section>

        <section class="card">
          <h3 class="block-title"><span class="icon">📊</span> 明细数据</h3>
          <p class="section-desc">{{ resultCase.sectionDesc }}</p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th v-for="h in resultCase.tableHeaders" :key="h">{{ h }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, i) in resultCase.tableRows" :key="i">
                  <td v-for="(cell, j) in row" :key="j">{{ cell }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <ul v-if="resultCase.dataHighlights?.length" class="highlights">
            <li v-for="(line, i) in resultCase.dataHighlights" :key="i">{{ line }}</li>
          </ul>
        </section>

        <section class="card chart-section">
          <h3 class="block-title"><span class="icon">📈</span> 可视化</h3>
          <div ref="chartRef" class="chart-box" />
        </section>

        <div class="actions">
          <button type="button" class="btn-excel" @click="exportExcel">导出 Excel</button>
          <button type="button" class="btn-pdf" @click="exportPdf">导出 PDF</button>
        </div>

        <section class="card ai-bottom">
          <div class="ai-bottom-head">
            <span class="ai-badge">AI 分析建议</span>
            <span class="ai-sub">基于当前查询与模拟数据，仅供参考</span>
          </div>
          <div class="ai-body">
            <pre class="ai-pre">{{ resultCase.aiSuggestion }}</pre>
          </div>
        </section>
      </template>

      <section v-else class="card empty">
        <p>点击上方案例将问题填入输入框，再点「查询」查看表格、图表与底部 AI 分析。</p>
      </section>
    </main>

  </div>
</template>

<script setup>
import * as echarts from 'echarts';
import { ref, computed, nextTick, onUnmounted } from 'vue';
import { demoCases } from './demoCases.js';

const customQuery = ref('');
const displayQuery = ref('');
const resultCaseId = ref(null);
const highlightedCaseId = ref(null);
const chartRef = ref(null);
const isThinking = ref(false);
const thinkingStepText = ref('正在解析问题意图…');
let chartInstance = null;
let thinkingTimer = null;
let stepIndex = 0;

const THINKING_STEPS = [
  '正在解析问题意图…',
  '正在匹配指标与口径…',
  '正在生成数据表与计算校验…',
  '正在渲染图表配置…',
  '正在汇总分析结论…',
];

const resultCase = computed(() => demoCases.find((c) => c.id === resultCaseId.value) || null);

function fillCase(c) {
  customQuery.value = c.query;
  highlightedCaseId.value = c.id;
}

function matchCaseByText(text) {
  const q = text.trim().toLowerCase();
  if (!q) return demoCases[0];
  if (/停车|车位/.test(q)) return demoCases.find((c) => c.id === 'parking-rank');
  if (/渠道|ota|小程序|售票/.test(q)) return demoCases.find((c) => c.id === 'ticket-channel');
  if (/客流|月份|月度|趋势|入园/.test(q)) return demoCases.find((c) => c.id === 'traffic-month');
  if (/客源|省份|省外/.test(q)) return demoCases.find((c) => c.id === 'origin-top');
  if (/酒店|入住|周末|平日/.test(q)) return demoCases.find((c) => c.id === 'hotel-week');
  if (/业务|消费|同比|2024|2025/.test(q)) return demoCases.find((c) => c.id === 'biz-yoy');
  return demoCases[0];
}

function startThinkingAnimation() {
  stepIndex = 0;
  thinkingStepText.value = THINKING_STEPS[0];
  if (thinkingTimer) clearInterval(thinkingTimer);
  thinkingTimer = setInterval(() => {
    stepIndex = (stepIndex + 1) % THINKING_STEPS.length;
    thinkingStepText.value = THINKING_STEPS[stepIndex];
  }, 520);
}

function stopThinkingAnimation() {
  if (thinkingTimer) {
    clearInterval(thinkingTimer);
    thinkingTimer = null;
  }
}

function runQuery() {
  const text = customQuery.value.trim();
  if (!text || isThinking.value) return;

  destroyChart();
  isThinking.value = true;
  startThinkingAnimation();

  const ms = 2000 + Math.floor(Math.random() * 400);
  window.setTimeout(() => {
    const c = matchCaseByText(text);
    resultCaseId.value = c.id;
    highlightedCaseId.value = c.id;
    displayQuery.value = text;
    stopThinkingAnimation();
    isThinking.value = false;
    nextTick(() => buildChart());
  }, ms);
}

function buildChart() {
  destroyChart();
  if (!chartRef.value || !resultCase.value) return;
  chartInstance = echarts.init(chartRef.value);
  chartInstance.setOption(resultCase.value.chartOption, true);
  window.addEventListener('resize', onResize);
}

function onResize() {
  chartInstance?.resize();
}

function destroyChart() {
  window.removeEventListener('resize', onResize);
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
}

function exportExcel() {
  if (!resultCase.value) return;
  import('xlsx').then((XLSX) => {
    const rows = resultCase.value.exportRows();
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '数据');
    const safe = (displayQuery.value || '查询').slice(0, 24);
    XLSX.writeFile(wb, `AI问数_${safe}_${Date.now()}.xlsx`);
  });
}

function exportPdf() {
  if (!resultCase.value) return;
  import('jspdf').then(({ jsPDF }) => {
    const doc = new jsPDF();
    let y = 16;
    doc.setFontSize(14);
    doc.text('AI 问数 · 查询结果', 14, y);
    y += 8;
    doc.setFontSize(9);
    const qLines = doc.splitTextToSize(`查询：${displayQuery.value || '—'}`, 180);
    doc.text(qLines, 14, y);
    y += qLines.length * 4 + 4;
    doc.setFontSize(10);
    doc.text('数据表（节选）', 14, y);
    y += 5;
    doc.setFontSize(8);
    const headers = resultCase.value.tableHeaders;
    const colW = 180 / Math.min(headers.length, 6);
    let x = 14;
    headers.slice(0, 6).forEach((h, i) => {
      doc.text(String(h).slice(0, 10), x + i * colW, y);
    });
    y += 4;
    resultCase.value.tableRows.slice(0, 18).forEach((row) => {
      row.slice(0, 6).forEach((cell, i) => {
        doc.text(String(cell).slice(0, 12), x + i * colW, y);
      });
      y += 4;
      if (y > 278) {
        doc.addPage();
        y = 16;
      }
    });
    y += 6;
    doc.setFontSize(10);
    doc.text('AI 分析建议', 14, y);
    y += 5;
    doc.setFontSize(8);
    const aiLines = doc.splitTextToSize(resultCase.value.aiSuggestion.replace(/\n+/g, ' '), 180);
    doc.text(aiLines, 14, y);
    doc.save(`AI问数_${Date.now()}.pdf`);
  });
}

onUnmounted(() => {
  stopThinkingAnimation();
  destroyChart();
});
</script>

<style scoped>
.layout {
  max-width: 1100px;
  margin: 0 auto;
  padding: 14px 14px 36px;
}
.top-bar {
  margin-bottom: 12px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.brand-dot {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(240, 198, 116, 0.45), rgba(200, 80, 40, 0.35));
  border: 1px solid rgba(229, 192, 123, 0.4);
  flex-shrink: 0;
}
h1 {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.sub {
  margin: 2px 0 0;
  font-size: 11px;
  opacity: 0.6;
}
.main {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card-compact {
  background: rgba(10, 14, 20, 0.88);
  border: 1px solid rgba(229, 192, 123, 0.22);
  border-radius: 12px;
  padding: 10px 12px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28);
}
.toolbar-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  flex-wrap: wrap;
}
.toolbar-row + .toolbar-row {
  margin-top: 8px;
}
.toolbar-label {
  flex: 0 0 auto;
  width: 36px;
  font-size: 11px;
  opacity: 0.65;
  padding-top: 5px;
}
.case-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  flex: 1;
  min-width: 0;
}
.case-chip {
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid rgba(229, 192, 123, 0.28);
  background: rgba(5, 9, 16, 0.65);
  color: #e8e6df;
  font-size: 11px;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
  line-height: 1.3;
}
.case-chip:hover {
  border-color: rgba(240, 198, 116, 0.55);
  background: rgba(229, 192, 123, 0.1);
}
.case-chip.active {
  background: linear-gradient(90deg, rgba(240, 198, 116, 0.32), rgba(242, 156, 56, 0.22));
  border-color: rgba(240, 198, 116, 0.65);
  color: #111;
  font-weight: 600;
}
.query-row input {
  flex: 1;
  min-width: 0;
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid rgba(229, 192, 123, 0.28);
  background: rgba(5, 9, 16, 0.55);
  color: #e8e6df;
  font-size: 12px;
}
.btn-primary {
  height: 32px;
  padding: 0 14px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(90deg, #f0c674, #f29c38);
  color: #111;
  font-weight: 600;
  font-size: 12px;
  cursor: pointer;
  flex-shrink: 0;
}
.btn-primary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.card {
  background: rgba(10, 14, 20, 0.88);
  border: 1px solid rgba(229, 192, 123, 0.28);
  border-radius: 14px;
  padding: 14px 16px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.35);
}

.thinking-card {
  min-height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-style: dashed;
  border-color: rgba(240, 198, 116, 0.35);
}
.thinking-inner {
  display: flex;
  align-items: center;
  gap: 16px;
}
.thinking-pulse {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, rgba(240, 198, 116, 0.5), rgba(242, 156, 56, 0.15));
  border: 2px solid rgba(240, 198, 116, 0.45);
  animation: pulse 1.2s ease-in-out infinite;
}
@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.06);
    opacity: 0.85;
  }
}
.thinking-title {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 700;
  color: #f0c674;
}
.thinking-step {
  margin: 0;
  font-size: 13px;
  opacity: 0.88;
  min-height: 1.4em;
}
.thinking-dots {
  display: flex;
  gap: 4px;
  margin-top: 10px;
}
.thinking-dots span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #f0c674;
  animation: bounce 1s ease-in-out infinite;
}
.thinking-dots span:nth-child(2) {
  animation-delay: 0.15s;
}
.thinking-dots span:nth-child(3) {
  animation-delay: 0.3s;
}
@keyframes bounce {
  0%,
  100% {
    transform: translateY(0);
    opacity: 0.4;
  }
  50% {
    transform: translateY(-5px);
    opacity: 1;
  }
}

.q-strip {
  padding: 10px 14px;
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;
}
.q-label {
  font-size: 11px;
  opacity: 0.55;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.q-val {
  font-size: 14px;
  color: #f0c674;
  line-height: 1.45;
}

.block-title {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}
.narrative {
  margin: 0;
  font-size: 13px;
  line-height: 1.75;
  opacity: 0.9;
}
.narrative-block .block-title {
  margin-bottom: 6px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 10px;
}
.kpi-card {
  background: rgba(5, 9, 16, 0.65);
  border: 1px solid rgba(229, 192, 123, 0.2);
  border-radius: 12px;
  padding: 12px 14px;
}
.kpi-label {
  font-size: 11px;
  opacity: 0.65;
  margin-bottom: 4px;
}
.kpi-value {
  font-size: 20px;
  font-weight: 700;
  color: #f0c674;
  letter-spacing: 0.02em;
}
.kpi-unit {
  font-size: 12px;
  font-weight: 600;
  margin-left: 2px;
  opacity: 0.9;
}
.kpi-meta {
  margin-top: 8px;
  font-size: 11px;
  opacity: 0.55;
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
.kpi-trend {
  color: #7ec8a8;
  opacity: 0.95;
}

.section-desc {
  margin: 0 0 10px;
  font-size: 12px;
  opacity: 0.72;
  line-height: 1.55;
}
.table-wrap {
  overflow-x: auto;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.06);
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
th,
td {
  padding: 8px 10px;
  text-align: left;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}
th {
  color: #f0c674;
  font-weight: 600;
  white-space: nowrap;
}
tbody tr:hover {
  background: rgba(255, 255, 255, 0.03);
}

.highlights {
  margin: 12px 0 0;
  padding: 0 0 0 18px;
  font-size: 12px;
  line-height: 1.65;
  opacity: 0.82;
}
.highlights li {
  margin-bottom: 6px;
}

.chart-section {
  padding-bottom: 12px;
}
.chart-box {
  height: 420px;
  width: 100%;
  min-height: 280px;
}

.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.btn-excel {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  background: #217346;
  color: #fff;
  font-size: 12px;
  cursor: pointer;
}
.btn-pdf {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  background: #c41e3a;
  color: #fff;
  font-size: 12px;
  cursor: pointer;
}

.ai-bottom {
  border-color: rgba(240, 198, 116, 0.35);
  background: linear-gradient(165deg, rgba(20, 24, 32, 0.95) 0%, rgba(10, 14, 20, 0.92) 100%);
}
.ai-bottom-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.ai-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  background: linear-gradient(90deg, rgba(240, 198, 116, 0.35), rgba(242, 156, 56, 0.25));
  color: #111;
  border: 1px solid rgba(240, 198, 116, 0.45);
}
.ai-sub {
  font-size: 11px;
  opacity: 0.5;
}
.ai-body {
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(0, 0, 0, 0.25);
  padding: 14px 16px;
}
.ai-pre {
  margin: 0;
  font-family: 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
  font-size: 13px;
  line-height: 1.85;
  white-space: pre-wrap;
  word-break: break-word;
  color: #e8e6df;
  opacity: 0.95;
}

.empty {
  text-align: center;
  opacity: 0.65;
  font-size: 13px;
  padding: 22px 16px;
}
.empty p {
  margin: 0;
  line-height: 1.6;
}
</style>
