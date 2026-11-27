// ゲームで使う金額。1件 = { value, kind, label, year, source, url, note }
// kind: "統計"  = 公的統計の値そのまま
//       "統計から計算" = 公的統計の値を割り算などで変換(計算式を note に書く)
//       "目安"  = 公的統計がない/取れていない。ゲーム上の仮定。根拠を note に書く
// 確認日: 2026-11-20
window.THS = window.THS || {};
(function () {
  var KAKEI = {
    source: "総務省統計局 家計調査年報(家計収支編)2025年 結果の概要(単身世帯・費目別 月平均)",
    url: "https://www.stat.go.jp/data/kakei/2025np/index.html",
    year: "2025年"
  };
  var JUTAKU = {
    source: "総務省 令和5年住宅・土地統計調査 住宅及び世帯に関する基本集計 表130-2(民営借家・専用住宅、家賃0円を含まない)",
    url: "https://www.e-stat.go.jp/dbview?sid=0004021532",
    url2: "https://www.jili.or.jp/lifeplan/houseeconomy/10111.html",
    year: "2023年(令和5年)"
  };
  var WAGE = {
    source: "厚生労働省 令和7年賃金構造基本統計調査 結果の概況",
    url: "https://www.mhlw.go.jp/toukei/itiran/roudou/chingin/kouzou/z2025/index.html",
    year: "2025年6月分"
  };
  function k(o, base) { var r = {}; for (var x in base) r[x] = base[x]; for (var y in o) r[y] = o[y]; return r; }
  var WEEKS = 4.3; // 1か月 ≒ 4.3週(30日÷7)

  window.THS.costs = {
    // ---- 給料(設定で使う) ----
    wage_20_24: k({ value: 242800, kind: "統計", label: "20〜24歳 一般労働者の賃金(男女計・月額)", note: "所定内給与。残業代・賞与は含まない。dl/02.pdf 第2表。" }, WAGE),
    wage_25_29: k({ value: 279400, kind: "統計", label: "25〜29歳 一般労働者の賃金(男女計・月額)", note: "所定内給与。dl/02.pdf 第2表。" }, WAGE),
    wage_all: k({ value: 340600, kind: "統計", label: "一般労働者の賃金(男女計・全年齢・月額)", note: "所定内給与。dl/01.pdf。" }, WAGE),
    starting_univ: k({ value: 262300, kind: "統計", label: "新規学卒者(大学)の賃金(男女計)", note: "dl/10.pdf 第10表。" }, WAGE),
    min_wage: {
      value: 1177, kind: "統計", label: "地域別最低賃金 全国加重平均(時給)",
      year: "令和8年度(2026年10月1日〜12月2日に都道府県ごとに順次発効)",
      source: "厚生労働省 報道発表(2026年9月3日)「全ての都道府県で地域別最低賃金の改定額が答申されました」",
      url: "https://www.mhlw.go.jp/stf/newpage_75950.html",
      note: "答申の全国加重平均(前年度1,121円から56円引上げ)。ゲームでは 1,177円×8時間×21日=197,736円 を月給とした(21日はゲームの仮定)。"
    },

    // ---- 家賃 ----
    rent_tokyo: k({ value: 94802, kind: "統計", label: "東京都 民営借家の1か月当たり家賃(平均・家賃0円を含まない)", note: "広さを問わない平均。ひとり暮らし向けの部屋より高めに出ることがある。" }, JUTAKU),
    rent_national: k({ value: 65496, kind: "統計", label: "全国 民営借家の1か月当たり家賃(平均・家賃0円を含まない)", note: "広さを問わない平均。" }, JUTAKU),
    rent_low: {
      value: 46290, kind: "目安", label: "宮崎県 民営借家の1か月当たり家賃(家賃が最も低い水準の県の一つ)",
      year: "2023年(令和5年)",
      source: "生命保険文化センターの紹介記事(表130-2の宮崎県の値として46,290円)。一次資料では未確認。裏づけ: 宮崎県「令和5年住宅・土地統計調査 結果の概要【宮崎県版】」表7 民営借家(木造)43,458円・(非木造)46,786円",
      url: "https://www.jili.or.jp/lifeplan/houseeconomy/10111.html",
      url2: "https://www.pref.miyazaki.lg.jp/documents/93287/93287_20250716164101-1.pdf",
      note: "e-Statの表130-2で宮崎県の値(0円を含まない)を直接確認できなかったため目安扱い。宮崎県の公表値(木造43,458円〜非木造46,786円)の範囲に収まる。"
    },

    // ---- 毎月の生活費(家計調査 単身世帯 2025年。単身世帯の平均年齢は58.6歳) ----
    food_month: k({ value: 49321, kind: "統計", label: "食料(単身世帯・月平均)", note: "単身世帯全体(平均58.6歳)の平均。外食を含む。" }, KAKEI),
    food_week: k({ value: Math.round(49321 / WEEKS), kind: "統計から計算", label: "食料 1週間分", note: "49,321円 ÷ 4.3週 で計算。" }, KAKEI),
    utility_month: k({ value: 13333, kind: "統計", label: "光熱・水道(単身世帯・月平均)", note: "" }, KAKEI),
    household_goods: k({ value: 6120, kind: "統計", label: "家具・家事用品(単身世帯・月平均)", note: "洗剤・ティッシュ・家電などを含む。" }, KAKEI),
    clothing: k({ value: 4908, kind: "統計", label: "被服及び履物(単身世帯・月平均)", note: "" }, KAKEI),
    fun_weekend: k({ value: Math.round(21173 / WEEKS), kind: "統計から計算", label: "教養娯楽 1週間分", note: "教養娯楽 月21,173円 ÷ 4.3週 で計算。" }, KAKEI),
    total_spending_single: k({ value: 173042, kind: "統計", label: "消費支出(単身世帯・月平均)", note: "結果画面の比較に使用。家賃を払っていない世帯も含む平均。" }, KAKEI),

    // ---- 目安(公的統計がない、またはゲーム上の仮定) ----
    food_week_cheap: { value: 7000, kind: "目安", label: "自炊中心の1週間の食費", note: "ゲームの仮定。家計調査の1週間分(約11,470円)の6割ほどに設定。" },
    food_week_eatout: { value: 16000, kind: "目安", label: "外食・コンビニ多めの1週間の食費", note: "ゲームの仮定。家計調査の1週間分の約1.4倍に設定。" },
    utility_saving: { value: 10000, kind: "目安", label: "冷暖房を我慢した月の光熱・水道", note: "ゲームの仮定。家計調査の月平均13,333円の約75%。" },
    phone_cheap: { value: 2000, kind: "目安", label: "格安SIM(小容量)の月額", note: "ゲームの仮定。各社の公開料金でよく見る価格帯を丸めた値。公的統計ではない。" },
    phone_major: { value: 7500, kind: "目安", label: "大手キャリア(中〜大容量)の月額", note: "ゲームの仮定。公的統計ではない。" },
    clinic: { value: 2000, kind: "目安", label: "風邪で内科にかかる(3割負担)", note: "初診料291点(令和6年度改定)×10円×3割=約870円に、薬代などを足した目安。令和8年度改定で点数が変わっている可能性あり。", url: "https://www.mhlw.go.jp/content/12404000/001374308.pdf" },
    otc_medicine: { value: 1200, kind: "目安", label: "市販の風邪薬", note: "ゲームの仮定。" },
    dentist: { value: 3000, kind: "目安", label: "歯医者(3割負担・初回)", note: "ゲームの仮定。治療内容で大きく変わる。" },
    wedding_gift: { value: 30000, kind: "目安", label: "友人の結婚式のご祝儀", note: "慣習として広く言われる額。公的統計はない。" },
    wedding_extra: { value: 8000, kind: "目安", label: "結婚式の服・美容院・交通など", note: "ゲームの仮定。" },
    condolence: { value: 5000, kind: "目安", label: "知人のお通夜の香典", note: "慣習として広く言われる額の一つ。公的統計はない。" },
    washer_new: { value: 45000, kind: "目安", label: "縦型洗濯機(単身向け)を買う", note: "ゲームの仮定。量販店でよく見る価格帯。" },
    washer_used: { value: 15000, kind: "目安", label: "中古の洗濯機", note: "ゲームの仮定。" },
    laundromat_month: { value: 4000, kind: "目安", label: "コインランドリーで1か月しのぐ", note: "ゲームの仮定。1回500円×8回。" },
    screen_repair: { value: 15000, kind: "目安", label: "スマホの画面修理", note: "ゲームの仮定。機種で大きく変わる。" },
    drinking: { value: 4500, kind: "目安", label: "会社の飲み会(1次会)", note: "ゲームの仮定。" },
    drinking_second: { value: 3000, kind: "目安", label: "2次会", note: "ゲームの仮定。" },
    gift_small: { value: 3000, kind: "目安", label: "友だちの誕生日プレゼント", note: "ゲームの仮定。" },
    concert: { value: 9800, kind: "目安", label: "好きなアーティストのライブ", note: "ゲームの仮定。チケット代のみ。" },
    umbrella: { value: 700, kind: "目安", label: "コンビニのビニール傘", note: "ゲームの仮定。" },
    taxi_short: { value: 2500, kind: "目安", label: "近距離のタクシー", note: "ゲームの仮定。" },
    taxi_long: { value: 6000, kind: "目安", label: "終電後のタクシー", note: "ゲームの仮定。" },
    netcafe: { value: 2500, kind: "目安", label: "ネットカフェのナイトパック", note: "ゲームの仮定。" },
    bike_repair: { value: 1500, kind: "目安", label: "自転車のパンク修理", note: "ゲームの仮定。" },
    subscription: { value: 1000, kind: "目安", label: "動画配信サービスの月額", note: "ゲームの仮定。" },
    konbini_snack: { value: 800, kind: "目安", label: "夜中のコンビニ", note: "ゲームの仮定。" },
    homecoming: { value: 18000, kind: "目安", label: "実家への帰省の往復交通費", note: "ゲームの仮定。距離で大きく変わる。" },
    farewell_collect: { value: 1000, kind: "目安", label: "同僚の送別会の集金", note: "ゲームの仮定。" },
    haircut: { value: 4500, kind: "目安", label: "美容院(カット)", note: "ゲームの仮定。" },
    haircut_cheap: { value: 1500, kind: "目安", label: "格安カット", note: "ゲームの仮定。" },
    fleamarket_sale: { value: -2500, kind: "目安", label: "フリマアプリで不用品が売れた(手数料・送料を引いた額)", note: "ゲームの仮定。マイナス=収入。" },
    glasses: { value: 12000, kind: "目安", label: "メガネを作り直す", note: "ゲームの仮定。" },
    lunch_coworker: { value: 1200, kind: "目安", label: "同僚とランチ", note: "ゲームの仮定。" }
  };
})();
