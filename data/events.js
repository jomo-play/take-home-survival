// 出来事カード。1件 = 1枚。追加方法は README.md「出来事の追加方法」を参照。
//
// 書き方:
// {
//   id: "英数字の一意な名前",
//   title: "見出し", text: "状況の説明(1〜2文)",
//   day: 5,              // 決まった日に必ず出す場合(固定カード)
//   days: [3, 25],       // ランダムカードが出てよい日の範囲(day が無いとき)
//   weight: 1,           // 出やすさ(大きいほど出やすい)。省略時 1
//   regions: ["tokyo"],  // 出る地域を絞る場合だけ書く
//   choices: [
//     { label: "選択肢", cost: "data/costs.js のキー", mult: 1,   // 支出(mult は倍率・省略可)
//       money: 0,          // cost を使わない時の金額(+は収入、-は支出)。使う時は理由をコメントに
//       save: 10000,       // 貯金に回す額(残高から引くが「支出」には数えない)
//       health: 0, mood: 0, // 体力・気分の増減
//       result: "選んだ後の一言", skipped: "我慢したこと(結果画面に並ぶ)" }
//   ]
// }
// 特別な cost: "overtime" = 設定の時給から計算する残業代(game.js の overtimePay を参照)
window.THS = window.THS || {};
window.THS.events = [
  // ===== 固定カード(毎回出る) =====
  {
    id: "savings", day: 1, title: "先取り貯金、する?",
    text: "給料が入った瞬間に貯金口座へ移せば、ないものとして暮らせるらしい。",
    choices: [
      { label: "2万円を先取り貯金", save: 20000, mood: 3, result: "未来の自分がちょっと喜んだ。" },
      { label: "1万円を先取り貯金", save: 10000, mood: 1, result: "無理のない一歩。" },
      { label: "今月は様子を見る", money: 0, mood: 0, result: "残ったら貯金しよう。残ったら。" }
    ]
  },
  {
    id: "phone_plan", day: 1, title: "スマホ代の引き落とし",
    text: "今月もスマホ代がやってくる。そういえばプランを見直せるらしい。",
    choices: [
      { label: "格安SIMに乗り換える", cost: "phone_cheap", mood: -3, result: "手続きは面倒だったけど、毎月これなら軽い。" },
      { label: "今の大手プランのまま", cost: "phone_major", mood: 2, result: "ギガは使い放題。気持ちも少し余裕。" }
    ]
  },
  {
    id: "food_w1", day: 2, title: "1週目の食料品", text: "給料日すぐの週。冷蔵庫はほぼ空っぽ。",
    choices: [
      { label: "自炊中心でがんばる", cost: "food_week_cheap", health: 3, mood: -4, result: "もやしとたまごは裏切らない。" },
      { label: "ふつうに買う", cost: "food_week", health: 2, mood: 0, result: "平均的な一週間。" },
      { label: "給料日だし外食しちゃう", cost: "food_week_eatout", health: -2, mood: 8, result: "幸せの味がした。" }
    ]
  },
  {
    id: "food_w2", day: 9, title: "2週目の食料品", text: "仕事が少し忙しくなってきた。帰りはいつも20時すぎ。",
    choices: [
      { label: "週末に作り置き", cost: "food_week_cheap", health: 3, mood: -5, result: "日曜の半分が台所で消えた。" },
      { label: "ふつうに買う", cost: "food_week", health: 1, mood: 0, result: "まあまあの一週間。" },
      { label: "コンビニと外食で乗り切る", cost: "food_week_eatout", health: -4, mood: 6, result: "ラクさにはお金がかかる。" }
    ]
  },
  {
    id: "utility", day: 12, title: "光熱費の請求",
    text: "電気・ガス・水道の請求が来た。来月に向けて使い方を決めよう。",
    choices: [
      { label: "エアコンも普通に使う", cost: "utility_month", health: 2, mood: 2, result: "快適は正義。" },
      { label: "暑さ寒さは気合いで我慢", cost: "utility_saving", health: -10, mood: -6, result: "布団にくるまって節約。体はちょっとつらい。", skipped: "冷暖房を我慢した" }
    ]
  },
  {
    id: "food_w3", day: 16, title: "3週目の食料品", text: "月の真ん中。残高アプリを開くのが少しこわい。",
    choices: [
      { label: "特売日を狙って買い込む", cost: "food_week_cheap", health: 2, mood: -3, result: "見切り品シールに詳しくなった。" },
      { label: "ふつうに買う", cost: "food_week", health: 1, mood: 0, result: "可もなく不可もなく。" },
      { label: "ストレスでデリバリー", cost: "food_week_eatout", health: -3, mood: 7, result: "配達料のことは考えない。" }
    ]
  },
  {
    id: "food_w4", day: 23, title: "4週目の食料品", text: "給料日まであと1週間ちょっと。",
    choices: [
      { label: "冷凍庫の在庫で耐える", cost: "food_week_cheap", mult: 0.7, health: -3, mood: -5, result: "謎の冷凍肉が発掘された。", skipped: "食費をぎりぎりまで削った" },
      { label: "ふつうに買う", cost: "food_week", health: 1, mood: 0, result: "最後まで平常運転。" },
      { label: "あと少しだし、ごほうび外食", cost: "food_week_eatout", health: -2, mood: 7, result: "月末の自分に未来をたくした。" }
    ]
  },

  // ===== ランダムカード =====
  {
    id: "cold", days: [3, 28], weight: 3, title: "のどがイガイガする",
    text: "朝起きたら、のどが痛い。熱は37.6度。",
    choices: [
      { label: "病院に行く", cost: "clinic", health: 8, mood: -1, result: "薬をもらって早めに回復。" },
      { label: "市販薬でしのぐ", cost: "otc_medicine", health: 0, mood: -2, result: "なんとか持ちこたえた。" },
      { label: "寝て治す(0円)", money: 0, health: -15, mood: -5, result: "3日長引いた。", skipped: "風邪で病院に行かなかった" }
    ]
  },
  {
    id: "wedding", days: [3, 20], weight: 2, title: "結婚式の招待状",
    text: "学生時代の友だちから招待状が届いた。式は今月末。",
    choices: [
      { label: "出席する", cost: "wedding_gift", health: -2, mood: 12, result: "いい式だった。財布は泣いた。", extraCost: "wedding_extra" },
      { label: "お祝いの品だけ送って欠席", cost: "gift_small", mult: 2, mood: -4, result: "おめでとうの気持ちは届いた、はず。" },
      { label: "メッセージだけ送る", money: 0, mood: -8, result: "少しだけ気まずい。", skipped: "友だちの結婚式を欠席した" }
    ]
  },
  {
    id: "funeral", days: [5, 25], weight: 1, title: "お世話になった人の訃報",
    text: "前の職場でお世話になった人の訃報が届いた。今夜がお通夜。",
    choices: [
      { label: "仕事を早めに切り上げて参列", cost: "condolence", health: -3, mood: 3, result: "行ってよかったと思えた。" },
      { label: "香典だけ同僚に託す", cost: "condolence", mood: -2, result: "気持ちだけは届けた。" }
    ]
  },
  {
    id: "washer", days: [4, 26], weight: 2, title: "洗濯機が動かない",
    text: "「ガコン」という音とともに洗濯機が止まった。水がたまったまま。",
    choices: [
      { label: "新品を買う", cost: "washer_new", mood: 4, result: "静かで速い。文明ってすごい。" },
      { label: "中古を探す", cost: "washer_used", mood: -1, health: -2, result: "運び込むのに腰をやられた。" },
      { label: "今月はコインランドリー", cost: "laundromat_month", health: -4, mood: -4, result: "待ち時間で本が1冊読めた。", skipped: "洗濯機を買い替えなかった" }
    ]
  },
  {
    id: "screen", days: [3, 27], weight: 2, title: "スマホを落とした",
    text: "駅の階段でスマホが手から逃げた。画面にきれいなクモの巣。",
    choices: [
      { label: "すぐ修理に出す", cost: "screen_repair", mood: 2, result: "新品みたいに戻った。" },
      { label: "保護フィルムを貼って使い続ける", money: -800, mood: -6, result: "指がちょっとチクチクする。", skipped: "割れたスマホを使い続けた" }
    ]
  },
  {
    id: "nomikai", days: [5, 26], weight: 3, title: "今夜、飲み会あるけど来る?",
    text: "先輩から声をかけられた。断りにくい空気。",
    choices: [
      { label: "2次会まで行く", cost: "drinking", health: -6, mood: 6, result: "楽しかったが、翌朝が重い。", extraCost: "drinking_second" },
      { label: "1次会だけ参加", cost: "drinking", health: -2, mood: 4, result: "ちょうどいい距離感。" },
      { label: "用事があることにする", money: 0, mood: -2, result: "家でゆっくり。少しだけ罪悪感。", skipped: "飲み会を断った" }
    ]
  },
  {
    id: "birthday", days: [3, 28], weight: 2, title: "親友の誕生日",
    text: "来週は親友の誕生日。毎年なにか贈り合っている。",
    choices: [
      { label: "ちゃんとしたプレゼント", cost: "gift_small", mood: 6, result: "すごく喜んでくれた。" },
      { label: "メッセージだけ", money: 0, mood: -3, result: "「気にしないで」と言われた。", skipped: "誕生日プレゼントを見送った" }
    ]
  },
  {
    id: "concert", days: [3, 22], weight: 2, title: "推しのライブ、追加公演",
    text: "ずっと行きたかったライブの追加公演が決まった。先行受付は今日まで。",
    choices: [
      { label: "申し込む", cost: "concert", mood: 15, health: -2, result: "当選した。生きててよかった。" },
      { label: "配信を待つ", money: 0, mood: -7, result: "タイムラインがまぶしい。", skipped: "推しのライブを見送った" }
    ]
  },
  {
    id: "rain", days: [2, 29], weight: 2, title: "急などしゃぶり",
    text: "駅を出たら、まさかの大雨。傘は家に置いてきた。",
    choices: [
      { label: "コンビニで傘を買う", cost: "umbrella", result: "家のビニール傘がまた1本増える。" },
      { label: "タクシーで帰る", cost: "taxi_short", mood: 3, result: "一瞬だけお金持ちの気分。" },
      { label: "走る", money: 0, health: -6, mood: -3, result: "靴の中が水たまり。", skipped: "大雨の中を走って帰った" }
    ]
  },
  {
    id: "toothache", days: [4, 27], weight: 2, title: "奥歯がしみる",
    text: "冷たい水を飲むと奥歯がキーンとする。",
    choices: [
      { label: "歯医者を予約", cost: "dentist", health: 6, mood: -2, result: "早めでよかったと言われた。" },
      { label: "様子を見る", money: 0, health: -8, mood: -3, result: "反対側の歯でかむクセがついた。", skipped: "歯医者に行かなかった" }
    ]
  },
  {
    id: "bike", days: [2, 28], weight: 1, regions: ["local"], title: "自転車がパンク",
    text: "朝、通勤に使う自転車のタイヤがぺしゃんこ。",
    choices: [
      { label: "自転車屋で修理", cost: "bike_repair", result: "5分で直った。" },
      { label: "しばらく歩いて通勤", money: 0, health: -5, mood: -3, result: "いい運動、ということにした。", skipped: "自転車を直さなかった" }
    ]
  },
  {
    id: "daily_goods", days: [6, 24], weight: 3, title: "日用品が一気に切れた",
    text: "洗剤、トイレットペーパー、シャンプー。なぜか同じ日に全部なくなる。",
    choices: [
      { label: "まとめて買う", cost: "household_goods", mood: 1, result: "家の在庫が満たされると落ち着く。" },
      { label: "一番安いものだけ最低限", cost: "household_goods", mult: 0.5, mood: -3, result: "紙がちょっとかたい。" }
    ]
  },
  {
    id: "clothes", days: [5, 25], weight: 2, title: "セールのお知らせ",
    text: "よく行く服屋から「本日まで最大50%OFF」の通知。靴にも穴があいていた。",
    choices: [
      { label: "必要な分だけ買う", cost: "clothing", mood: 5, result: "新しい靴は歩きやすい。" },
      { label: "見なかったことにする", money: 0, mood: -3, result: "穴のあいた靴で雨の日がつらい。", skipped: "服と靴を買わなかった" }
    ]
  },
  {
    id: "weekend", days: [6, 27], weight: 3, title: "何もない週末",
    text: "予定ゼロの土日。天気はいい。",
    choices: [
      { label: "映画とカフェで出かける", cost: "fun_weekend", mood: 9, result: "いい気分転換になった。" },
      { label: "家でゴロゴロ", money: 0, health: 4, mood: -1, result: "体は休まった。ちょっと退屈。" },
      { label: "無料の公園を散歩", money: 0, health: 3, mood: 4, result: "お金を使わない休日も悪くない。" }
    ]
  },
  {
    id: "overtime", days: [4, 22], weight: 2, title: "残業してくれない?",
    text: "上司から「今週5時間くらい残業できる?」と聞かれた。",
    choices: [
      { label: "引き受ける", cost: "overtime", health: -7, mood: -3, result: "へとへと。でも残業代が入る(ゲームではすぐ入金)。" },
      { label: "断る", money: 0, mood: 1, result: "定時で帰る夕焼けはきれい。" }
    ]
  },
  {
    id: "subscription", days: [2, 28], weight: 2, title: "無料体験が終わります",
    text: "動画配信サービスの無料体験が明日で終わる。解約するのを忘れていた。",
    choices: [
      { label: "続ける", cost: "subscription", mood: 3, result: "夜の楽しみは続く。" },
      { label: "今すぐ解約", money: 0, mood: -1, result: "あのドラマの続きは来月の自分にまかせた。" }
    ]
  },
  {
    id: "konbini", days: [3, 29], weight: 2, title: "深夜のコンビニ",
    text: "仕事帰り、コンビニの明かりが妙にまぶしい。新作スイーツが並んでいる。",
    choices: [
      { label: "スイーツとアイスを買う", cost: "konbini_snack", mood: 4, health: -1, result: "罪の味。" },
      { label: "まっすぐ帰る", money: 0, mood: -1, result: "えらい。たぶん。" }
    ]
  },
  {
    id: "homecoming", days: [8, 26], weight: 1, title: "親から電話",
    text: "「最近帰ってこないけど、元気?」。週末に顔を見せにきてほしいらしい。",
    choices: [
      { label: "帰省する", cost: "homecoming", mood: 8, health: 3, result: "ごはんを山ほど持たされた。" },
      { label: "電話で近況を話す", money: 0, mood: -2, result: "次の連休には帰ると約束した。", skipped: "実家に帰らなかった" }
    ]
  },
  {
    id: "farewell", days: [5, 28], weight: 2, title: "送別会の集金",
    text: "お世話になった同僚が異動に。お祝いの品の集金が回ってきた。",
    choices: [
      { label: "払う", cost: "farewell_collect", mood: 1, result: "寄せ書きにも一言書いた。" }
    ]
  },
  {
    id: "haircut", days: [5, 25], weight: 2, title: "前髪が目に刺さる",
    text: "さすがに髪が伸びすぎた。",
    choices: [
      { label: "いつもの美容院", cost: "haircut", mood: 6, result: "髪が軽いと気分も軽い。" },
      { label: "格安カット", cost: "haircut_cheap", mood: 1, result: "10分で終わった。仕上がりは、まあ。" },
      { label: "自分で切る", money: 0, mood: -6, result: "左右の長さがちがう気がする。", skipped: "美容院をがまんした" }
    ]
  },
  {
    id: "fleamarket", days: [3, 28], weight: 1, title: "フリマアプリから通知",
    text: "前に出品した使わないバッグに「購入されました」の通知。",
    choices: [
      { label: "発送する", cost: "fleamarket_sale", mood: 4, result: "部屋もお財布もちょっと軽く…いや、お財布は重くなった。" }
    ]
  },
  {
    id: "glasses", days: [4, 26], weight: 1, title: "メガネを踏んだ",
    text: "寝ぼけてベッドの横のメガネを踏んだ。つるが曲がっている。",
    choices: [
      { label: "作り直す", cost: "glasses", mood: 2, result: "よく見える。世界はこんなにくっきりしていた。" },
      { label: "テープで補強", money: 0, mood: -5, health: -2, result: "ちょっとななめに見える。", skipped: "メガネを直さなかった" }
    ]
  },
  {
    id: "lastrain", days: [6, 28], weight: 2, title: "終電を逃した",
    text: "飲み会が盛り上がりすぎて、気づけば終電は行ったあと。",
    choices: [
      { label: "タクシーで帰る", cost: "taxi_long", mood: -2, result: "メーターが上がるたびに酔いがさめた。" },
      { label: "ネットカフェで始発待ち", cost: "netcafe", health: -6, mood: -3, result: "首が痛い。" },
      { label: "1時間半歩いて帰る", money: 0, health: -10, mood: -2, result: "夜明けの街を見た。", skipped: "終電後に歩いて帰った" }
    ]
  },
  {
    id: "lunch", days: [2, 27], weight: 2, title: "ランチ行かない?",
    text: "同僚にランチに誘われた。今日はお弁当を持ってきている。",
    choices: [
      { label: "行く", cost: "lunch_coworker", mood: 4, result: "職場のうわさ話に詳しくなった。" },
      { label: "お弁当があるので", money: 0, mood: -1, result: "自分の卵焼きもなかなかうまい。" }
    ]
  }
];
