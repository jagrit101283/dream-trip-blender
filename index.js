var DATA = [
  {
    name: "Munnar & Varkala",
    sub: "Kerala, India • Tea peaks & red-cliff beaches",
    mHub: "Munnar Peaks (1,600m)",
    bHub: "Varkala Cliff Beach",
    dist: "245 km mountain-to-coast route",
    clim: ["mountains", "beaches", "temperate"],
    vibe: ["relax", "adventure", "culture"],
    tier: 1, daily: 6500, flight: 14000,
    act: {
      mountains: ["Sunrise jeep trek to Kolukkumalai Peak", "Hike Eravikulam ridge trails"],
      beaches: ["Surf & swim at Varkala Beach", "Cliffside cafe sunset over Arabian Sea"],
      temperate: ["Tea & spice plantation walk", "Boating at Mattupetty Dam"],
      adventure: ["Paragliding over Vagamon hills", "Paddleboarding on Varkala waves"],
      relax: ["Ayurvedic full-body spa therapy", "Sunset cliffside yoga session"],
      culture: ["Kathakali dance show", "Kerala Sadhya & seafood feast"]
    },
    both: ["Sunset dinner on Varkala Cliff", "Alleppey backwater houseboat cruise", "Sunrise tea tasting in Western Ghats"]
  },
  {
    name: "Coorg & Gokarna",
    sub: "Karnataka, India • Coffee hills & crescent coves",
    mHub: "Tadiandamol Peak (1,748m)",
    bHub: "Om & Kudle Beach",
    dist: "320 km forest-to-beach route",
    clim: ["mountains", "beaches", "temperate"],
    vibe: ["relax", "adventure", "culture"],
    tier: 1, daily: 6000, flight: 12500,
    act: {
      mountains: ["Summit trek to Tadiandamol Peak", "Sunset hike to Mandalpatti viewpoint"],
      beaches: ["Beach-hop trek from Kudle to Paradise Beach", "Sunset shack dinner on Gokarna sand"],
      temperate: ["Coffee estate & filter-coffee tasting", "Walk at Dubare Elephant Camp"],
      adventure: ["River rafting on Barapole rapids", "Kayaking at Om Beach"],
      relax: ["Treehouse stay in Coorg coffee forest", "Sunset meditation by Gokarna cliffs"],
      culture: ["Tibetan monastery visit at Bylakuppe", "Traditional Kodava feast"]
    },
    both: ["Bonfire night under Gokarna stars", "Sunrise coffee brewing on misty deck", "Estuary sunset boat cruise"]
  },
  {
    name: "Madeira Island",
    sub: "Portugal • Cloud ridges & volcanic lava pools",
    mHub: "Pico do Arieiro (1,818m)",
    bHub: "Porto Moniz Lava Pools",
    dist: "52 km peak-to-ocean loop",
    clim: ["mountains", "temperate", "beaches"],
    vibe: ["adventure", "culture", "relax"],
    tier: 2, daily: 13500, flight: 62000,
    act: {
      mountains: ["Sunrise ridge hike at Pico do Arieiro", "Walk above clouds at Bica da Cana"],
      beaches: ["Swim in volcanic lava pools at Porto Moniz", "Sunbathe at Calheta golden cove"],
      temperate: ["Trek 25 Fontes waterfall trail", "Monte cable car over Funchal"],
      adventure: ["Waterfall canyoning tour", "Dolphin & whale catamaran sail"],
      relax: ["Oceanfront infinity pool & spa", "Sunset drinks at Cabo Girao skywalk"],
      culture: ["Funchal tropical fruit market", "Madeira wine lodge tour"]
    },
    both: ["Golden-hour catamaran sea cliff cruise", "Traditional Espetada dinner", "Sunrise picnic above the clouds"]
  }
];

var inr = true, list = [], cur = 0, swaps = {};

function money(v) {
  return inr ? "₹" + Math.round(v).toLocaleString("en-IN") : "$" + Math.round(v / 84).toLocaleString("en-US");
}

function toggleCurr() {
  inr = !inr;
  document.getElementById("currBtn").textContent = inr ? "INR (₹)" : "USD ($)";
  if (list.length) drawCost(list[cur]);
}

function updLbl() {
  var v = +document.getElementById("slider").value;
  var a = document.getElementById("nameA").value || "Traveler A";
  var b = document.getElementById("nameB").value || "Traveler B";
  document.getElementById("lblA").textContent = v + "% " + a;
  document.getElementById("lblB").textContent = (100 - v) + "% " + b;
}

function score(d, c, v, b) {
  var s = 45;
  if (d.clim.indexOf(c) !== -1) s += 28;
  if (d.vibe.indexOf(v) !== -1) s += 17;
  s += Math.abs(d.tier - b) === 0 ? 10 : 5;
  return Math.min(100, s);
}

function blend() {
  updLbl();
  var nA = document.getElementById("nameA").value || "Traveler A";
  var cA = document.getElementById("climA").value;
  var vA = document.getElementById("vibeA").value;
  var bA = +document.getElementById("budA").value;

  var nB = document.getElementById("nameB").value || "Traveler B";
  var cB = document.getElementById("climB").value;
  var vB = document.getElementById("vibeB").value;
  var bB = +document.getElementById("budB").value;

  var wA = +document.getElementById("slider").value / 100;
  var days = +document.getElementById("days").value;

  list = DATA.map(function (d) {
    var sA = score(d, cA, vA, bA);
    var sB = score(d, cB, vB, bB);
    var total = Math.round((sA * wA + sB * (1 - wA)) - Math.abs(sA - sB) * 0.2);
    return Object.assign({}, d, { sA: sA, sB: sB, total: total, nA: nA, cA: cA, vA: vA, nB: nB, cB: cB, vB: vB, days: days });
  }).sort(function (a, b) { return b.total - a.total; });

  swaps = {};
  pick(0);
}

function pick(i) {
  cur = i;
  document.getElementById("cards").innerHTML = list.map(function (d, idx) {
    return (
      '<div class="d-card ' + (idx === cur ? 'active' : '') + '" onclick="pick(' + idx + ')">' +
        '<span class="score">' + d.total + '%</span>' +
        '<h3>' + d.name + '</h3>' +
        '<p>' + d.sub + '</p>' +
        '<div class="m-lbl">' + d.nA + ': ' + d.sA + '%</div>' +
        '<div class="meter"><div class="m1" style="width:' + d.sA + '%"></div></div>' +
        '<div class="m-lbl">' + d.nB + ': ' + d.sB + '%</div>' +
        '<div class="meter"><div class="m2" style="width:' + d.sB + '%"></div></div>' +
      '</div>'
    );
  }).join("");

  var d = list[cur];
  drawItin(d);
  drawMap(d);
  drawCost(d);
}

function swap(day, slot) {
  var k = cur + "-" + day + "-" + slot;
  swaps[k] = (swaps[k] || 0) + 1;
  drawItin(list[cur]);
}

function drawItin(d) {
  document.getElementById("itinTitle").textContent = d.days + "-Day Blended Plan: " + d.name;
  var pA = d.act[d.cA].concat(d.act[d.vA]);
  var pB = d.act[d.cB].concat(d.act[d.vB]);
  var h = "";
  for (var day = 1; day <= d.days; day++) {
    var a = pA[(day - 1 + (swaps[cur + "-" + day + "-a"] || 0)) % pA.length];
    var b = pB[(day - 1 + (swaps[cur + "-" + day + "-b"] || 0)) % pB.length];
    var s = d.both[(day - 1 + (swaps[cur + "-" + day + "-s"] || 0)) % d.both.length];
    h +=
      '<div class="day">' +
        '<strong>Day ' + day + '</strong>' +
        '<div class="act a1"><span><b>' + d.nA + ':</b> ' + a + '</span><button type="button" class="swap" onclick="swap(' + day + ',\'a\')">Swap</button></div>' +
        '<div class="act a2"><span><b>' + d.nB + ':</b> ' + b + '</span><button type="button" class="swap" onclick="swap(' + day + ',\'b\')">Swap</button></div>' +
        '<div class="act a3"><span><b>Both:</b> ' + s + '</span><button type="button" class="swap" onclick="swap(' + day + ',\'s\')">Swap</button></div>' +
      '</div>';
  }
  document.getElementById("itin").innerHTML = h;
}

function drawMap(d) {
  document.getElementById("map").innerHTML =
    '<svg viewBox="0 0 300 90" width="100%" height="90">' +
      '<path d="M25 75 L65 20 L105 75 Z" fill="#0d9488"/>' +
      '<polygon points="65,20 55,34 65,30 75,34" fill="#fff"/>' +
      '<path d="M85 45 Q150 10 225 60" fill="none" stroke="#7c3aed" stroke-width="3" stroke-dasharray="5,5"/>' +
      '<circle cx="245" cy="25" r="12" fill="#f97316"/>' +
      '<path d="M180 75 Q220 55 275 75 Z" fill="#fde047"/>' +
      '<path d="M170 78 Q220 70 280 78" fill="none" stroke="#0284c7" stroke-width="4"/>' +
    '</svg>' +
    '<div class="map-lbl">' +
      '<span class="c1">' + d.mHub + '</span>' +
      '<span class="c2">' + d.bHub + '</span>' +
    '</div>' +
    '<div class="map-sub">' + d.dist + '</div>';
}

function drawCost(d) {
  var fl = d.flight * 2;
  var st = d.daily * d.days * 2;
  var tot = fl + st;
  document.getElementById("cost").innerHTML =
    '<div class="cost-cap">Estimated Total (2 Travelers • ' + d.days + ' Days)</div>' +
    '<h2>' + money(tot) + '</h2>' +
    '<div class="c-row"><span>Flights (x2)</span><strong>' + money(fl) + '</strong></div>' +
    '<div class="c-row"><span>Stay, Food & Activities</span><strong>' + money(st) + '</strong></div>' +
    '<div class="c-row" style="border:none;"><span>Per Person</span><strong>' + money(tot / 2) + '</strong></div>';
}

blend();
