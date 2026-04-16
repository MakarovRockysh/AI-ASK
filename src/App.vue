<template>
  <div class="layout">
    <header class="top-bar">
      <div class="brand">
        <span class="brand-dot" />
        <div>
          <h1>AI 问数</h1>
          <p class="sub">演示站 · 点击案例或输入问题，生成图表并支持导出</p>
        </div>
      </div>
    </header>

    <main class="main">
      <section class="card cases-card">
        <h2>效果案例</h2>
        <p class="hint">点击下列文案，立即加载对应数据表、图表与 AI 建议（共 6 组）</p>
        <div class="case-chips">
          <button
            v-for="c in demoCases"
            :key="c.id"
            type="button"
            class="case-chip"
            :class="{ active: selectedId === c.id }"
            @click="selectCase(c)"
          >
            {{ c.shortTitle }}
          </button>
        </div>
      </section>

      <section class="card query-card">
        <label for="q">自定义查询（可选）</label>
        <div class="query-row">
          <input
            id="q"
            v-model="customQuery"
            type="text"
            placeholder="输入问题后点击查询，将按关键词匹配最接近的案例"
            @keyup.enter="runCustom"
          />
          <button type="button" class="btn-primary" @click="runCustom">查询</button>
        </div>
      </section>

      <template v-if="activeCase">
        <section class="card">
          <div class="q-bar">
            <span class="q-label">当前查询：</span>
            <span class="q-val">{{ displayQuery }}</span>
          </div>
        </section>

        <section class="card">
          <h3><span class="icon">📊</span> 数据概览</h3>
          <p class="section-desc">{{ activeCase.sectionDesc }}</p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th v-for="h in activeCase.tableHeaders" :key="h">{{ h }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, i) in activeCase.tableRows" :key="i">
                  <td v-for="(cell, j) in row" :key="j">{{ cell }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="card">
          <h3><span class="icon">📈</span> 图表</h3>
          <div ref="chartRef" class="chart-box" />
        </section>

        <section class="card ai-card">
          <h3><span class="icon">💡</span> AI 建议</h3>
          <p class="ai-text">{{ activeCase.aiSuggestion }}</p>
        </section>

        <div class="actions">
          <button type="button" class="btn-excel" @click="exportExcel">导出 Excel</button>
          <button type="button" class="btn-pdf" @click="exportPdf">导出 PDF</button>
        </div>
      </template>

      <section v-else class="card empty">
        <p>请从上方选择一个案例，或输入自定义问题后点击「查询」。</p>
      </section>
    </main>

    <footer class="footer">
      <span>静态演示数据 · 可部署至 Cloudflare Pages（<code>npm run build</code> → <code>dist</code>）</span>
    </footer>
  </div>
</template>

<script setup>
import * as echarts from 'echarts';
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue';
import { demoCases } from './demoCases.js';

const selectedId = ref(null);
const customQuery = ref('');
const displayQuery = ref('');
const chartRef = ref(null);
let chartInstance = null;

const activeCase = computed(() => demoCases.find((c) => c.id === selectedId.value) || null);

function selectCase(c) {
  selectedId.value = c.id;
  displayQuery.value = c.query;
  nextTick(() => buildChart());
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

function runCustom() {
  const text = customQuery.value.trim();
  if (!text) return;
  const c = matchCaseByText(text);
  selectedId.value = c.id;
  displayQuery.value = text;
  nextTick(() => buildChart());
}

function buildChart() {
  destroyChart();
  if (!chartRef.value || !activeCase.value) return;
  chartInstance = echarts.init(chartRef.value);
  chartInstance.setOption(activeCase.value.chartOption, true);
}

function destroyChart() {
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
}

function exportExcel() {
  if (!activeCase.value) return;
  import('xlsx').then((XLSX) => {
    const rows = activeCase.value.exportRows();
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '数据');
    const safe = (displayQuery.value || '查询').slice(0, 24);
    XLSX.writeFile(wb, `AI问数_${safe}_${Date.now()}.xlsx`);
  });
}

function exportPdf() {
  if (!activeCase.value) return;
  import('jspdf').then(({ jsPDF }) => {
    const doc = new jsPDF();
    let y = 18;
    doc.setFontSize(15);
    doc.text('AI 问数 · 查询结果', 14, y);
    y += 9;
    doc.setFontSize(10);
    doc.text(`查询：${(displayQuery.value || '—').slice(0, 60)}`, 14, y);
    y += 8;
    doc.setFontSize(11);
    doc.text('数据表', 14, y);
    y += 6;
    doc.setFontSize(9);
    const headers = activeCase.value.tableHeaders;
    const colW = 180 / headers.length;
    let x = 14;
    headers.forEach((h, i) => {
      doc.text(String(h).slice(0, 8), x + i * colW, y);
    });
    y += 5;
    activeCase.value.tableRows.forEach((row) => {
      row.forEach((cell, i) => {
        doc.text(String(cell).slice(0, 10), x + i * colW, y);
      });
      y += 5;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });
    y += 6;
    doc.setFontSize(11);
    doc.text('AI 建议', 14, y);
    y += 6;
    doc.setFontSize(9);
    const lines = doc.splitTextToSize(activeCase.value.aiSuggestion, 180);
    doc.text(lines, 14, y);
    doc.save(`AI问数_${Date.now()}.pdf`);
  });
}

onMounted(() => {
  if (demoCases.length) selectCase(demoCases[0]);
});

onUnmounted(destroyChart);
</script>

<style scoped>
.layout {
  max-width: 960px;
  margin: 0 auto;
  padding: 20px 16px 40px;
}
.top-bar {
  margin-bottom: 20px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 14px;
}
.brand-dot {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(240, 198, 116, 0.45), rgba(200, 80, 40, 0.35));
  border: 1px solid rgba(229, 192, 123, 0.4);
}
h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.sub {
  margin: 4px 0 0;
  font-size: 12px;
  opacity: 0.65;
}
.main {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.card {
  background: rgba(10, 14, 20, 0.88);
  border: 1px solid rgba(229, 192, 123, 0.28);
  border-radius: 16px;
  padding: 18px 20px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.35);
}
.cases-card h2 {
  margin: 0 0 8px;
  font-size: 15px;
  color: #f0c674;
}
.hint {
  margin: 0 0 14px;
  font-size: 12px;
  opacity: 0.7;
  line-height: 1.5;
}
.case-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.case-chip {
  padding: 10px 16px;
  border-radius: 999px;
  border: 1px solid rgba(229, 192, 123, 0.35);
  background: rgba(5, 9, 16, 0.75);
  color: #e8e6df;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}
.case-chip:hover {
  border-color: rgba(240, 198, 116, 0.65);
  background: rgba(229, 192, 123, 0.12);
}
.case-chip.active {
  background: linear-gradient(90deg, rgba(240, 198, 116, 0.35), rgba(242, 156, 56, 0.28));
  border-color: rgba(240, 198, 116, 0.8);
  color: #111;
  font-weight: 600;
}
.query-card label {
  display: block;
  font-size: 12px;
  margin-bottom: 8px;
  opacity: 0.85;
}
.query-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.query-row input {
  flex: 1;
  min-width: 200px;
  height: 42px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid rgba(229, 192, 123, 0.35);
  background: rgba(5, 9, 16, 0.6);
  color: #e8e6df;
  font-size: 14px;
}
.btn-primary {
  height: 42px;
  padding: 0 22px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(90deg, #f0c674, #f29c38);
  color: #111;
  font-weight: 600;
  cursor: pointer;
}
.q-bar {
  font-size: 14px;
}
.q-label {
  opacity: 0.65;
  margin-right: 8px;
}
.q-val {
  color: #f0c674;
}
h3 {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}
.section-desc {
  margin: 0 0 12px;
  font-size: 13px;
  opacity: 0.75;
  line-height: 1.5;
}
.table-wrap {
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
th,
td {
  padding: 8px 10px;
  text-align: left;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
th {
  color: #f0c674;
  font-weight: 600;
}
.chart-box {
  height: 320px;
  width: 100%;
}
.ai-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.65;
  opacity: 0.88;
}
.actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.btn-excel {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  background: #217346;
  color: #fff;
  font-size: 13px;
  cursor: pointer;
}
.btn-pdf {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  background: #c41e3a;
  color: #fff;
  font-size: 13px;
  cursor: pointer;
}
.empty {
  text-align: center;
  opacity: 0.7;
  font-size: 14px;
}
.empty p {
  margin: 0;
}
.footer {
  margin-top: 28px;
  text-align: center;
  font-size: 11px;
  opacity: 0.5;
}
.footer code {
  font-size: 10px;
}
</style>
