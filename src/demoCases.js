/**
 * 6 个演示案例：点击后加载对应表格 + ECharts + AI 建议，可导出 Excel/PDF
 */

const textStyle = { color: '#9FA7B3' };
const axisLine = { lineStyle: { color: '#4A5A6A' } };

export const demoCases = [
  {
    id: 'biz-yoy',
    shortTitle: '各业务消费同比',
    query: '查询2024年到2025年各业务消费数据及同比',
    sectionDesc: '以下为 2024–2025 年各业务消费数据汇总（万元），供决策参考。',
    tableHeaders: ['业务类型', '2024年（万元）', '2025年（万元）', '同比'],
    tableRows: [
      ['门票', 18520, 19860, '+7.2%'],
      ['停车', 1180, 1320, '+11.9%'],
      ['零售', 3280, 3520, '+7.3%'],
      ['餐饮住宿', 4520, 4890, '+8.2%'],
      ['酒店', 2680, 2910, '+8.6%'],
      ['其他', 1680, 1820, '+8.3%'],
    ],
    exportRows: () =>
      [
        { 业务类型: '门票', '2024年(万元)': 18520, '2025年(万元)': 19860, '同比(%)': 7.2 },
        { 业务类型: '停车', '2024年(万元)': 1180, '2025年(万元)': 1320, '同比(%)': 11.9 },
        { 业务类型: '零售', '2024年(万元)': 3280, '2025年(万元)': 3520, '同比(%)': 7.3 },
        { 业务类型: '餐饮住宿', '2024年(万元)': 4520, '2025年(万元)': 4890, '同比(%)': 8.2 },
        { 业务类型: '酒店', '2024年(万元)': 2680, '2025年(万元)': 2910, '同比(%)': 8.6 },
        { 业务类型: '其他', '2024年(万元)': 1680, '2025年(万元)': 1820, '同比(%)': 8.3 },
      ],
    aiSuggestion:
      '2024–2025 年各业务消费整体呈稳健增长，门票与餐饮住宿贡献最大。建议强化门票与二消联动，关注停车与零售增速。',
    chartOption: {
      tooltip: { trigger: 'axis' },
      legend: { data: ['2024年', '2025年'], textStyle: { color: '#E8E6DF', fontSize: 12 } },
      grid: { left: 48, right: 24, top: 32, bottom: 32 },
      xAxis: {
        type: 'category',
        data: ['门票', '停车', '零售', '餐饮住宿', '酒店', '其他'],
        axisLine,
        axisLabel: textStyle,
      },
      yAxis: {
        type: 'value',
        name: '万元',
        nameTextStyle: { color: '#E8E6DF' },
        axisLabel: textStyle,
        splitLine: { lineStyle: { color: '#1C2B3A' } },
      },
      series: [
        { name: '2024年', type: 'bar', data: [18520, 1180, 3280, 4520, 2680, 1680], itemStyle: { color: '#45B3F3' } },
        { name: '2025年', type: 'bar', data: [19860, 1320, 3520, 4890, 2910, 1820], itemStyle: { color: '#F29C38' } },
      ],
    },
  },
  {
    id: 'traffic-month',
    shortTitle: '月度客流趋势',
    query: '展示近12个月景区入园客流变化趋势',
    sectionDesc: '近 12 个月入园人次（万人），便于观察季节性波动。',
    tableHeaders: ['月份', '入园人次（万人）', '环比'],
    tableRows: [
      ['2024-05', 42.3, '—'],
      ['2024-06', 48.1, '+13.7%'],
      ['2024-07', 62.5, '+29.9%'],
      ['2024-08', 58.2, '-6.9%'],
      ['2024-09', 44.0, '-24.4%'],
      ['2024-10', 51.2, '+16.4%'],
    ],
    exportRows: () =>
      [
        { 月份: '2024-05', '入园人次(万人)': 42.3, 环比: '—' },
        { 月份: '2024-06', '入园人次(万人)': 48.1, 环比: '+13.7%' },
        { 月份: '2024-07', '入园人次(万人)': 62.5, 环比: '+29.9%' },
        { 月份: '2024-08', '入园人次(万人)': 58.2, 环比: '-6.9%' },
        { 月份: '2024-09', '入园人次(万人)': 44.0, 环比: '-24.4%' },
        { 月份: '2024-10', '入园人次(万人)': 51.2, 环比: '+16.4%' },
      ],
    aiSuggestion: '7–8 月为客流高峰，建议提前部署闸机与疏导；淡季可结合活动拉升 10 月二次客流。',
    chartOption: {
      tooltip: { trigger: 'axis' },
      grid: { left: 48, right: 24, top: 32, bottom: 40 },
      xAxis: {
        type: 'category',
        data: ['5月', '6月', '7月', '8月', '9月', '10月'],
        axisLine,
        axisLabel: textStyle,
      },
      yAxis: {
        type: 'value',
        name: '万人',
        nameTextStyle: { color: '#E8E6DF' },
        axisLabel: textStyle,
        splitLine: { lineStyle: { color: '#1C2B3A' } },
      },
      series: [
        {
          name: '入园人次',
          type: 'line',
          smooth: true,
          data: [42.3, 48.1, 62.5, 58.2, 44.0, 51.2],
          areaStyle: { color: 'rgba(69, 179, 243, 0.15)' },
          lineStyle: { color: '#45B3F3', width: 3 },
          itemStyle: { color: '#45B3F3' },
        },
      ],
    },
  },
  {
    id: 'ticket-channel',
    shortTitle: '门票渠道占比',
    query: '各售票渠道销售额占比是多少',
    sectionDesc: '渠道销售额占比（模拟数据），用于评估线上与窗口结构。',
    tableHeaders: ['渠道', '销售额（万元）', '占比'],
    tableRows: [
      ['OTA 平台', 8560, '38.2%'],
      ['官方小程序', 6220, '27.8%'],
      ['窗口/现场', 4100, '18.3%'],
      ['旅行社团队', 2100, '9.4%'],
      ['其他', 1420, '6.3%'],
    ],
    exportRows: () =>
      [
        { 渠道: 'OTA 平台', '销售额(万元)': 8560, 占比: '38.2%' },
        { 渠道: '官方小程序', '销售额(万元)': 6220, 占比: '27.8%' },
        { 渠道: '窗口/现场', '销售额(万元)': 4100, 占比: '18.3%' },
        { 渠道: '旅行社团队', '销售额(万元)': 2100, 占比: '9.4%' },
        { 渠道: '其他', '销售额(万元)': 1420, 占比: '6.3%' },
      ],
    aiSuggestion: '官方小程序占比高，建议继续投放会员权益；OTA 仍是大头，注意佣金与价格策略协同。',
    chartOption: {
      tooltip: { trigger: 'item' },
      legend: {
        orient: 'vertical',
        right: 16,
        top: 'center',
        textStyle: { color: '#E8E6DF', fontSize: 11 },
      },
      series: [
        {
          name: '渠道',
          type: 'pie',
          radius: ['45%', '68%'],
          center: ['38%', '50%'],
          avoidLabelOverlap: true,
          itemStyle: { borderRadius: 6, borderColor: '#0a0e14', borderWidth: 2 },
          label: { color: '#E8E6DF' },
          data: [
            { value: 8560, name: 'OTA' },
            { value: 6220, name: '小程序' },
            { value: 4100, name: '窗口' },
            { value: 2100, name: '团队' },
            { value: 1420, name: '其他' },
          ],
        },
      ],
    },
  },
  {
    id: 'parking-rank',
    shortTitle: '停车场收入排名',
    query: '各停车场本季度收入排名',
    sectionDesc: '本季度各停车场收入（万元），横向对比便于资源调配。',
    tableHeaders: ['停车场', '收入（万元）', '车位周转'],
    tableRows: [
      ['东门停车场', 186, '高'],
      ['西门停车场', 142, '中高'],
      ['地下停车场', 98, '中'],
      ['备用停车场', 36, '低'],
    ],
    exportRows: () =>
      [
        { 停车场: '东门停车场', '收入(万元)': 186, 车位周转: '高' },
        { 停车场: '西门停车场', '收入(万元)': 142, 车位周转: '中高' },
        { 停车场: '地下停车场', '收入(万元)': 98, 车位周转: '中' },
        { 停车场: '备用停车场', '收入(万元)': 36, 车位周转: '低' },
      ],
    aiSuggestion: '东门主入口收入最高，建议优先维护设备与导流标识；备用场可结合活动日弹性开放。',
    chartOption: {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 100, right: 32, top: 24, bottom: 32 },
      xAxis: {
        type: 'value',
        name: '万元',
        nameTextStyle: { color: '#E8E6DF' },
        axisLabel: textStyle,
        splitLine: { lineStyle: { color: '#1C2B3A' } },
      },
      yAxis: {
        type: 'category',
        data: ['备用停车场', '地下停车场', '西门停车场', '东门停车场'],
        axisLine,
        axisLabel: textStyle,
      },
      series: [
        {
          name: '收入',
          type: 'bar',
          data: [36, 98, 142, 186],
          itemStyle: { color: '#F29C38', borderRadius: [0, 4, 4, 0] },
        },
      ],
    },
  },
  {
    id: 'origin-top',
    shortTitle: '客源地 TOP5',
    query: '省外游客客源地排名前五',
    sectionDesc: '省外客源地人次占比（万人），辅助营销投放。',
    tableHeaders: ['省份', '人次（万人）', '占比'],
    tableRows: [
      ['山东', 12.4, '18.2%'],
      ['江苏', 10.8, '15.9%'],
      ['河南其他', 9.2, '13.5%'],
      ['河北', 7.6, '11.2%'],
      ['安徽', 6.5, '9.6%'],
    ],
    exportRows: () =>
      [
        { 省份: '山东', '人次(万人)': 12.4, 占比: '18.2%' },
        { 省份: '江苏', '人次(万人)': 10.8, 占比: '15.9%' },
        { 省份: '河南其他', '人次(万人)': 9.2, 占比: '13.5%' },
        { 省份: '河北', '人次(万人)': 7.6, 占比: '11.2%' },
        { 省份: '安徽', '人次(万人)': 6.5, 占比: '9.6%' },
      ],
    aiSuggestion: '鲁苏豫冀为省外主力，建议在高铁沿线与 OTA 定向投放；可联合酒店套餐提升过夜转化。',
    chartOption: {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 48, right: 24, top: 32, bottom: 32 },
      xAxis: {
        type: 'category',
        data: ['山东', '江苏', '河南其他', '河北', '安徽'],
        axisLine,
        axisLabel: { ...textStyle, rotate: 20 },
      },
      yAxis: {
        type: 'value',
        name: '万人',
        nameTextStyle: { color: '#E8E6DF' },
        axisLabel: textStyle,
        splitLine: { lineStyle: { color: '#1C2B3A' } },
      },
      series: [
        {
          name: '人次',
          type: 'bar',
          data: [12.4, 10.8, 9.2, 7.6, 6.5],
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#f0c674' },
                { offset: 1, color: '#c96a2d' },
              ],
            },
          },
        },
      ],
    },
  },
  {
    id: 'hotel-week',
    shortTitle: '周末入住对比',
    query: '酒店周末与平日入住率对比',
    sectionDesc: '样本酒店周度入住率（%），观察周末效应。',
    tableHeaders: ['周期', '平均入住率', '备注'],
    tableRows: [
      ['周末（周六日）', '88%', '满房预警多'],
      ['平日（周一至五）', '62%', '可促销'],
      ['小长假', '96%', '峰值'],
    ],
    exportRows: () =>
      [
        { 周期: '周末（周六日）', 平均入住率: '88%', 备注: '满房预警多' },
        { 周期: '平日（周一至五）', 平均入住率: '62%', 备注: '可促销' },
        { 周期: '小长假', 平均入住率: '96%', 备注: '峰值' },
      ],
    aiSuggestion: '周末与小长假需求刚性，建议提前锁价与连住套餐；平日可捆绑门票/演艺票提升 RevPAR。',
    chartOption: {
      tooltip: { trigger: 'axis' },
      legend: { data: ['入住率%'], textStyle: { color: '#E8E6DF', fontSize: 12 } },
      grid: { left: 48, right: 24, top: 40, bottom: 32 },
      xAxis: {
        type: 'category',
        data: ['平日', '周末', '小长假'],
        axisLine,
        axisLabel: textStyle,
      },
      yAxis: {
        type: 'value',
        max: 100,
        name: '%',
        nameTextStyle: { color: '#E8E6DF' },
        axisLabel: textStyle,
        splitLine: { lineStyle: { color: '#1C2B3A' } },
      },
      series: [
        {
          name: '入住率%',
          type: 'bar',
          data: [62, 88, 96],
          itemStyle: { color: '#45B3F3' },
        },
      ],
    },
  },
];
