// 額面の月給から手取りの「目安」を計算する。料率は data/rates.js から読む。
// 単純化: 標準報酬月額は額面そのものとして扱う / 賞与なし / 扶養なし / 40歳未満
(function () {
  var R = window.THS.rates;

  function salaryDeduction(annual, min) {
    var d;
    if (annual <= 1625000) d = 550000;
    else if (annual <= 1800000) d = annual * 0.4 - 100000;
    else if (annual <= 3600000) d = annual * 0.3 + 80000;
    else if (annual <= 6600000) d = annual * 0.2 + 440000;
    else if (annual <= 8500000) d = annual * 0.1 + 1100000;
    else d = 1950000;
    return Math.max(min, Math.floor(d));
  }

  function incomeTaxAnnual(taxable) {
    if (taxable <= 0) return 0;
    var b = R.incomeTax.brackets, t = 0;
    for (var i = 0; i < b.length; i++) {
      if (taxable <= b[i].upTo) { t = taxable * b[i].rate - b[i].minus; break; }
    }
    if (!t && taxable > b[b.length - 1].upTo) t = taxable * 0.40 - 2796000;
    return Math.floor(t * (1 + R.incomeTax.reconstruction));
  }

  function basicDeduction(totalIncome) {
    var list = R.incomeTax.basicDeduction;
    for (var i = 0; i < list.length; i++) if (totalIncome <= list[i].upTo) return list[i].amount;
    return 0;
  }

  // gross: 月の額面, opts.firstYear: 住民税なし
  function calcTakeHome(gross, opts) {
    opts = opts || {};
    var health = Math.round(gross * R.healthInsurance.value / 2);
    var child = Math.round(gross * R.childSupport.value / 2);
    var pension = Math.round(gross * R.pension.value / 2);
    var employment = Math.round(gross * R.employmentInsurance.value);
    var social = health + child + pension + employment;

    var annual = gross * 12;
    var socialAnnual = social * 12;

    // 所得税(令和8年分)
    var empIncome = annual - salaryDeduction(annual, R.incomeTax.salaryDeductionMin);
    var taxable = Math.floor((empIncome - socialAnnual - basicDeduction(empIncome)) / 1000) * 1000;
    var incomeTax = Math.round(incomeTaxAnnual(taxable) / 12);

    // 住民税(前年も同じ収入と仮定)
    var resident = 0;
    if (!opts.firstYear) {
      var rt = R.residentTax;
      var empIncomeR = annual - salaryDeduction(annual, rt.salaryDeductionMin);
      var taxableR = Math.floor((empIncomeR - socialAnnual - rt.basicDeduction) / 1000) * 1000;
      if (taxableR > 0) {
        var shotokuwari = Math.max(0, Math.floor(taxableR * rt.rate) - rt.adjustment);
        resident = Math.round((shotokuwari + rt.perCapita) / 12 / 100) * 100;
      }
    }

    var takeHome = gross - social - incomeTax - resident;
    return {
      gross: gross,
      items: [
        { label: "健康保険", value: health },
        { label: "子ども・子育て支援金", value: child },
        { label: "厚生年金", value: pension },
        { label: "雇用保険", value: employment },
        { label: "所得税(復興税込み)", value: incomeTax },
        { label: opts.firstYear ? "住民税(1年目はなし)" : "住民税", value: resident }
      ],
      deductions: social + incomeTax + resident,
      takeHome: takeHome
    };
  }

  window.THS.calcTakeHome = calcTakeHome;
})();
