// 手取り計算に使う料率・税の数字。
// 1項目 = { value, year, source, url, note }。値を変えたら sources.md も直す。
// 確認日: 2026-11-20
window.THS = window.THS || {};
window.THS.rates = {
  checked: "2026-11-20",

  // ---- 社会保険(会社員・協会けんぽ・40歳未満を想定) ----
  healthInsurance: {
    label: "健康保険料率(協会けんぽ 全国平均)",
    value: 0.099, // 労使合計。本人負担はこの半分
    year: "令和8年度(2026年3月分〜)",
    source: "全国健康保険協会(協会けんぽ) 令和8年度保険料率",
    url: "https://www.kyoukaikenpo.or.jp/about/business/insurance_rate/rate_prefectures/r08",
    url2: "https://www.kyoukaikenpo.or.jp/shibu/hiroshima/assets/2026050702.pdf", // 「全国平均保険料率は…9.9%」の記載
    note: "都道府県ごとに違う。ゲームでは全国平均を使用。40〜64歳の介護保険料(1.62%)は対象外として計算。"
  },
  childSupport: {
    label: "子ども・子育て支援金率",
    value: 0.0023, // 労使合計
    year: "令和8年4月分〜",
    source: "全国健康保険協会(協会けんぽ) 令和8年度保険料率のお知らせ",
    url: "https://www.kyoukaikenpo.or.jp/g7/cat330/sb3130/r08/",
    note: "健康保険料とあわせて徴収される新しい料率。"
  },
  pension: {
    label: "厚生年金保険料率",
    value: 0.183, // 労使合計
    year: "2017年9月以降固定",
    source: "日本年金機構 厚生年金保険料額表",
    url: "https://www.nenkin.go.jp/service/kounen/hokenryo/ryogaku/ryogakuhyo/index.html",
    note: "本人負担は半分の9.15%。"
  },
  employmentInsurance: {
    label: "雇用保険料率(労働者負担・一般の事業)",
    value: 0.005,
    year: "令和8年度(2026年4月〜)",
    source: "厚生労働省(山梨労働局) 令和8年度 雇用保険料率のご案内",
    url: "https://jsite.mhlw.go.jp/yamanashi-roudoukyoku/koyouhoken_R8.html",
    note: "労働者負担 5/1,000。"
  },

  // ---- 所得税(令和8年分) ----
  incomeTax: {
    label: "所得税(令和8年分の基礎控除・給与所得控除)",
    year: "令和8年分",
    source: "国税庁 源泉所得税の改正のあらまし(令和8年4月)1ページ目",
    url: "https://www.nta.go.jp/publication/pamph/gensen/2026kaisei.pdf",
    // 基礎控除: 合計所得489万円以下は104万円(本則62万+特例42万)、489万超655万以下は67万円、それ超は62万円
    basicDeduction: [
      { upTo: 4890000, amount: 1040000 },
      { upTo: 6550000, amount: 670000 },
      { upTo: 23500000, amount: 620000 }
    ],
    salaryDeductionMin: 740000, // 給与所得控除の最低保障額(令和8年分)
    // 税率表(速算表)
    brackets: [
      { upTo: 1950000, rate: 0.05, minus: 0 },
      { upTo: 3300000, rate: 0.10, minus: 97500 },
      { upTo: 6950000, rate: 0.20, minus: 427500 },
      { upTo: 9000000, rate: 0.23, minus: 636000 },
      { upTo: 18000000, rate: 0.33, minus: 1536000 }
    ],
    reconstruction: 0.021, // 復興特別所得税
    note: "年額を計算して12で割った目安。実際の毎月の源泉徴収は税額表で行い、年末調整で精算される。基礎控除104万円・給与所得控除の最低保障額74万円は令和8・9年分の特例(令和10年分からは別の仕組み)。"
  },

  // ---- 住民税(令和8年度=2025年の所得にかかる) ----
  residentTax: {
    label: "住民税(所得割10%・均等割等5,000円)",
    year: "令和8年度",
    source: "総務省 個人住民税 / 群馬県 令和7年度税制改正(住民税への適用時期) / 江戸川区 所得控除(令和8年度の要件、基礎控除43万円) / 総務省 税制改正資料(住民税の基礎控除は改正なし・最高43万円)",
    url: "https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/150790_06.html",
    url2: "https://www.pref.gunma.jp/site/tax/738517.html",
    url3: "https://www.city.edogawa.tokyo.jp/e013/kurashi/zeikin/juminzei/zei_gaiyo/shotokukojyo.html",
    url4: "https://www.soumu.go.jp/main_content/001075462.pdf",
    rate: 0.10,
    perCapita: 5000, // 均等割4,000円+森林環境税1,000円
    basicDeduction: 430000,
    salaryDeductionMin: 650000,
    adjustment: 2500, // 調整控除(合計所得200万以下の典型値の目安)
    note: "目安。前年と今年の収入が同じと仮定し、調整控除は一律2,500円で近似。社会人1年目は住民税がかからない(前年に所得がないため)。"
  }
};
