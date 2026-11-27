// 遊ぶ前に選ぶ「設定」。1設定 = 1件。追加するときはこの配列に足すだけ。
// salary は月の額面(所定内給与)。出典つき。
window.THS = window.THS || {};
window.THS.settings = [
  {
    id: "tokyo_20s",
    name: "東京・20代前半",
    desc: "都内でひとり暮らし2年目。給料は同年代の全国平均くらい。",
    salary: 242800,
    salaryBasis: "wage_20_24",
    region: "tokyo",
    firstYear: false
  },
  {
    id: "tokyo_rookie",
    name: "東京・社会人1年目",
    desc: "大卒の初任給。住民税はまだかからない(前年の所得がないため)。",
    salary: 262300,
    salaryBasis: "starting_univ",
    region: "tokyo",
    firstYear: true
  },
  {
    id: "local_20s",
    name: "地方都市・20代後半",
    desc: "地方都市でひとり暮らし。給料は25〜29歳の全国平均くらい。健康保険料率は都道府県で異なる(ここでは全国平均9.9%)。",
    salary: 279400,
    salaryBasis: "wage_25_29",
    region: "local",
    firstYear: false
  },
  {
    id: "minwage",
    name: "最低賃金でフルタイム",
    desc: "時給は2026年度の最低賃金の全国平均(1,177円)。1日8時間×月21日働く(ゲームの仮定)。健康保険料率は都道府県で異なる(ここでは全国平均9.9%)。",
    salary: 197736, // 1,177円 × 8時間 × 21日
    salaryBasis: "min_wage",
    region: "local",
    firstYear: false
  },
  {
    id: "average",
    name: "全国平均の月給",
    desc: "全年齢の一般労働者の平均。それでも急な出費は来る。",
    salary: 340600,
    salaryBasis: "wage_all",
    region: "tokyo",
    firstYear: false
  }
];

// 地域ごとの家賃の選択肢(最初の1枚目のカードで選ぶ)。cost は data/costs.js のキー。
window.THS.rentOptions = {
  tokyo: [
    { label: "駅近の部屋(東京都の民営借家の平均家賃)", cost: "rent_tokyo", health: 0, mood: 10, note: "通勤がラク。" },
    { label: "郊外の部屋(全国平均くらいの家賃)", cost: "rent_national", health: -5, mood: 0, note: "通勤が長くて少し疲れる。" }
  ],
  local: [
    { label: "新しめの部屋(全国平均くらいの家賃)", cost: "rent_national", health: 0, mood: 8, note: "住み心地はいい。" },
    { label: "築古の部屋(家賃が安い県の平均くらい)", cost: "rent_low", health: -3, mood: -3, note: "冬はすきま風。" }
  ]
};
