// 手取りサバイバル 本体
(function () {
  var T = window.THS;
  var DAYS = 30;
  var RANDOM_EVENTS = 9; // 1プレイで出すランダムカードの枚数
  var START = { health: 70, mood: 60 };
  var SHARE_TAG = "手取りサバイバル";

  var state = null;

  function $(id) { return document.getElementById(id); }
  function yen(n) { return (n < 0 ? "-" : "") + Math.abs(Math.round(n)).toLocaleString("ja-JP") + "円"; }
  function signedYen(n) { return (n > 0 ? "+" : n < 0 ? "-" : "±") + Math.abs(Math.round(n)).toLocaleString("ja-JP") + "円"; }
  function clamp(v) { return Math.max(0, Math.min(100, v)); }
  function rand(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  function show(id) {
    var s = document.querySelectorAll(".screen");
    for (var i = 0; i < s.length; i++) s[i].classList.remove("active");
    $(id).classList.add("active");
    window.scrollTo(0, 0);
  }

  // 残業5時間ぶんの手取り目安: 時給(月給÷(8時間×21日))×1.25×5時間×0.8(社会保険・税の目安)
  function overtimePay() {
    var hourly = state.setting.salary / (8 * 21);
    return Math.round(hourly * 1.25 * 5 * 0.8 / 10) * 10;
  }

  // 選択肢の金額(+は収入、-は支出)と根拠の種類を返す
  function choiceMoney(c) {
    var total = 0, kind = null;
    if (c.cost === "overtime") { return { money: overtimePay(), kind: "目安" }; }
    if (c.cost) {
      var item = T.costs[c.cost];
      if (!item) { console.warn("costs.js に無いキー:", c.cost); return { money: 0, kind: null }; }
      total -= Math.round(item.value * (c.mult || 1));
      kind = item.kind;
    }
    if (c.extraCost && T.costs[c.extraCost]) {
      total -= T.costs[c.extraCost].value;
      if (T.costs[c.extraCost].kind === "目安") kind = "目安";
    }
    if (typeof c.money === "number") total += c.money;
    if (c.save) total -= c.save;
    return { money: total, kind: kind };
  }

  // ---------- 設定画面 ----------
  function renderSettings() {
    var box = $("setting-list");
    box.innerHTML = "";
    T.settings.forEach(function (s) {
      var b = document.createElement("button");
      b.className = "setting";
      b.innerHTML = "<strong>" + s.name + "</strong><span class='sal'>額面 " + yen(s.salary) + "</span><span class='desc'>" + s.desc + "</span>";
      b.addEventListener("click", function () { startPayslip(s); });
      box.appendChild(b);
    });
  }

  function startPayslip(setting) {
    var calc = T.calcTakeHome(setting.salary, { firstYear: setting.firstYear });
    state = {
      setting: setting, calc: calc,
      money: calc.takeHome, health: START.health, mood: START.mood,
      spent: 0, income: 0, saved: 0, skipped: [], deck: [], index: 0, ended: false
    };
    $("payslip-name").textContent = setting.name;
    $("ps-gross").textContent = yen(calc.gross);
    var items = $("ps-items");
    items.innerHTML = "";
    calc.items.forEach(function (it) {
      var r = document.createElement("div");
      r.className = "row";
      r.innerHTML = "<span>" + it.label + "</span><span>-" + it.value.toLocaleString("ja-JP") + "円</span>";
      items.appendChild(r);
    });
    $("ps-take").textContent = yen(calc.takeHome);
    show("screen-payslip");
  }

  // ---------- 山札づくり ----------
  function buildDeck() {
    var region = state.setting.region;
    var fixed = [], pool = [];
    T.events.forEach(function (e) {
      if (e.regions && e.regions.indexOf(region) < 0) return;
      if (typeof e.day === "number") fixed.push({ ev: e, day: e.day });
      else pool.push(e);
    });
    // 重みつきで重複なしに選ぶ
    var picked = [];
    var bag = pool.slice();
    while (picked.length < RANDOM_EVENTS && bag.length) {
      var sum = bag.reduce(function (a, e) { return a + (e.weight || 1); }, 0);
      var r = Math.random() * sum, i = 0;
      for (; i < bag.length; i++) { r -= (bag[i].weight || 1); if (r <= 0) break; }
      i = Math.min(i, bag.length - 1);
      var ev = bag.splice(i, 1)[0];
      var range = ev.days || [2, DAYS - 1];
      picked.push({ ev: ev, day: rand(range[0], range[1]) });
    }
    // 家賃カード(1日目の最初)
    var rentCard = {
      day: 1,
      ev: {
        id: "rent", title: "住む部屋を決める",
        text: "今月の家賃は給料日に引き落とし。どの部屋に住んでいることにする?",
        choices: T.rentOptions[region].map(function (o) {
          return { label: o.label, cost: o.cost, health: o.health, mood: o.mood, result: o.note };
        })
      }
    };
    var deck = fixed.concat(picked);
    deck.sort(function (a, b) { return a.day - b.day; });
    return [rentCard].concat(deck);
  }

  // ---------- ゲーム進行 ----------
  function startGame() {
    state.deck = buildDeck();
    state.index = 0;
    show("screen-game");
    renderHud();
    renderCard();
  }

  function renderHud() {
    var cur = state.deck[state.index];
    $("hud-day").textContent = (cur ? cur.day : DAYS) + "日目 / " + DAYS;
    var m = $("hud-money");
    m.textContent = "残高 " + yen(state.money);
    m.classList.toggle("neg", state.money < 0);
    $("bar-health").style.width = state.health + "%";
    $("bar-mood").style.width = state.mood + "%";
    $("num-health").textContent = state.health;
    $("num-mood").textContent = state.mood;
    $("bar-health").parentNode.classList.toggle("low", state.health < 30);
    $("bar-mood").parentNode.classList.toggle("low", state.mood < 30);
    $("progress").textContent = Math.min(state.index + 1, state.deck.length) + " / " + state.deck.length + " 枚目";
  }

  function renderCard() {
    var cur = state.deck[state.index];
    var ev = cur.ev;
    $("card-day").textContent = cur.day + "日目";
    $("card-title").textContent = ev.title;
    $("card-text").textContent = ev.text;
    $("card-result").classList.add("hidden");
    var box = $("card-choices");
    box.innerHTML = "";
    box.classList.remove("hidden");
    ev.choices.forEach(function (c) {
      var info = choiceMoney(c);
      var b = document.createElement("button");
      b.className = "choice";
      if (c.save) info.kind = null;
      var tag = info.kind ? "<em class='tag " + (info.kind === "目安" ? "est" : "stat") + "'>" + (info.kind === "目安" ? "目安" : "統計") + "</em>" : "";
      b.innerHTML = "<span class='c-label'>" + c.label + "</span><span class='c-money " + (info.money > 0 ? "plus" : info.money < 0 ? "minus" : "") + "'>" + (info.money === 0 ? "0円" : signedYen(info.money)) + tag + "</span>";
      b.addEventListener("click", function () { choose(c, info.money); });
      box.appendChild(b);
    });
    var card = $("card");
    card.classList.remove("enter");
    void card.offsetWidth;
    card.classList.add("enter");
  }

  function choose(c, money) {
    state.money += money;
    var outflow = money + (c.save || 0); // 貯金分は支出に数えない
    if (c.save) state.saved += c.save;
    if (outflow < 0) state.spent += -outflow; else state.income += outflow;
    var dh = c.health || 0, dm = c.mood || 0;
    state.health = clamp(state.health + dh);
    state.mood = clamp(state.mood + dm);
    if (c.skipped) state.skipped.push(c.skipped);

    $("card-choices").classList.add("hidden");
    $("result-text").textContent = c.result || "";
    var parts = [];
    parts.push((c.save ? "貯金へ " : "お金 ") + (money === 0 ? "±0円" : signedYen(money)));
    if (dh) parts.push("体力 " + (dh > 0 ? "+" : "") + dh);
    if (dm) parts.push("気分 " + (dm > 0 ? "+" : "") + dm);
    $("result-delta").textContent = parts.join(" / ");
    $("card-result").classList.remove("hidden");
    renderHud();

    var last = state.index >= state.deck.length - 1;
    state.ended = state.health <= 0 || state.mood <= 0 || last;
    $("btn-next").textContent = state.ended ? "結果を見る" : "次へ";
  }

  function next() {
    if (state.ended) return showResult();
    state.index++;
    renderHud();
    renderCard();
  }

  // ---------- 結果 ----------
  function grade() {
    var s = state, take = s.calc.takeHome;
    if (s.health <= 0) return { t: "ダウン", sub: "月の途中で寝込んでしまった。お金より先に体が尽きた。" };
    if (s.mood <= 0) return { t: "燃え尽き", sub: "節約しすぎて心のほうが先に空っぽに。" };
    if (s.money < 0) return { t: "赤字フィニッシュ", sub: "給料日の前に残高がマイナス。来月の自分に借りを作った。" };
    if (s.money + s.saved >= take * 0.1 && s.health >= 50 && s.mood >= 50) return { t: "余裕の黒字", sub: "お金も体も気分も残った。理想の1か月。" };
    if (s.health >= 40 && s.mood >= 40) return { t: "やりくり上手", sub: "黒字で、まだ笑えている。上出来。" };
    return { t: "ギリギリ生還", sub: "黒字にはなった。ただし何かを削って。" };
  }

  function showResult() {
    var g = grade();
    var s = state;
    var early = s.health <= 0 || s.mood <= 0;
    var dayEnd = s.deck[s.index].day;
    $("res-setting").textContent = s.setting.name + " / 手取り " + yen(s.calc.takeHome) + (early ? " / " + dayEnd + "日目で終了" : "");
    $("res-grade").textContent = g.t;
    $("res-grade-sub").textContent = g.sub;
    $("res-money").textContent = yen(s.money);
    $("res-saved").textContent = s.saved ? "(先取り貯金 " + yen(s.saved) + " は別)" : "";
    $("res-money").classList.toggle("neg", s.money < 0);
    $("res-health").textContent = s.health;
    $("res-mood").textContent = s.mood;
    $("res-spent").textContent = yen(s.spent) + (s.income ? "(臨時収入 " + yen(s.income) + ")" : "");
    var avg = T.costs.total_spending_single;
    $("res-compare").textContent = "参考: 家計調査(" + avg.year + ")の単身世帯の消費支出は月平均 " + yen(avg.value) + "。ただし平均年齢は58.6歳で、持ち家の人も含みます。";
    var ul = $("res-skipped");
    ul.innerHTML = "";
    if (!s.skipped.length) {
      var li = document.createElement("li"); li.textContent = "とくになし。がまんしない1か月だった。"; ul.appendChild(li);
    } else {
      s.skipped.forEach(function (x) { var li = document.createElement("li"); li.textContent = x; ul.appendChild(li); });
    }
    var text = "【" + SHARE_TAG + "】" + s.setting.name + "(手取り(目安)" + Math.round(s.calc.takeHome / 1000) / 10 + "万円)で30日" + (early ? "に挑戦、" + dayEnd + "日目で力尽きた" : "") + "\n"
      + "判定: " + g.t + "\n残高 " + yen(s.money) + (s.saved ? "(+貯金" + yen(s.saved) + ")" : "") + " / 体力" + s.health + " / 気分" + s.mood
      + (s.skipped.length ? "\nやり過ごしたこと " + s.skipped.length + "件" : "") + "\n";
    var url = location.href.split("#")[0].split("?")[0];
    $("btn-share").href = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(text)
      + "&hashtags=" + encodeURIComponent(SHARE_TAG)
      + (url.indexOf("http") === 0 ? "&url=" + encodeURIComponent(url) : "");
    show("screen-result");
  }

  // ---------- ボタン ----------
  $("btn-start").addEventListener("click", function () { renderSettings(); show("screen-setup"); });
  $("btn-random").addEventListener("click", function () { startPayslip(T.settings[rand(0, T.settings.length - 1)]); });
  $("btn-go").addEventListener("click", startGame);
  $("btn-next").addEventListener("click", next);
  $("btn-retry").addEventListener("click", function () { renderSettings(); show("screen-setup"); });

  // テスト用(ブラウザのコンソールや自動テストから使う)
  window.THS._debug = { get state() { return state; }, choiceMoney: choiceMoney, grade: grade };
})();
