/* =========================================================
   Grünblick Minigolf – Interaktionen
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Daten ---------- */
  var HOLES = [
    { name: "Der Einstieg", desc: "Gerade Bahn zum Warmwerden.", par: 2, level: "leicht" },
    { name: "Die Welle", desc: "Zwei sanfte Hügel bis zum Loch.", par: 2, level: "leicht" },
    { name: "Bananenkurve", desc: "Eine lange Linkskurve mit Bande.", par: 3, level: "mittel" },
    { name: "Wippe", desc: "Die Brücke kippt erst, wenn der Ball drüber ist.", par: 3, level: "mittel" },
    { name: "Bachlauf", desc: "Über die Brücke, sonst ab ins Wasser.", par: 3, level: "mittel" },
    { name: "Pyramide", desc: "Nur der richtige Schwung bringt den Ball über die Spitze.", par: 3, level: "schwer" },
    { name: "Kleiner Kreis", desc: "Das Loch liegt in einer flachen Mulde.", par: 2, level: "leicht" },
    { name: "Tunnelblick", desc: "Drei Tunnel, nur einer führt ans Ziel.", par: 3, level: "mittel" },
    { name: "Der Looping", desc: "Mit genug Tempo einmal ganz herum.", par: 3, level: "schwer" },
    { name: "Windmühle", desc: "Timing ist alles: durch die drehenden Flügel.", par: 3, level: "mittel" },
    { name: "Zickzack", desc: "Vier Banden, ein Plan.", par: 3, level: "mittel" },
    { name: "Vulkan", desc: "Hinauf in den Krater, doch nicht zu schnell.", par: 3, level: "schwer" },
    { name: "Schmale Gasse", desc: "Kaum breiter als der Ball.", par: 2, level: "leicht" },
    { name: "Insel", desc: "Das Grün liegt mitten im Teich.", par: 3, level: "schwer" },
    { name: "Treppe", desc: "Drei Stufen abwärts zum Loch.", par: 2, level: "leicht" },
    { name: "Labyrinth", desc: "Hecken aus Kunstrasen und viele Sackgassen.", par: 3, level: "schwer" },
    { name: "Doppelloch", desc: "Zwei Löcher, aber nur eins zählt.", par: 2, level: "mittel" },
    { name: "Der Abschied", desc: "Ein letzter Schlag in die Röhre, der Ball bleibt bei uns.", par: 1, level: "leicht" }
  ];

  // 0 = Sonntag … 6 = Samstag; Zeiten in Minuten seit Mitternacht
  var HOURS = {
    1: [14 * 60, 20 * 60],
    2: [14 * 60, 20 * 60],
    3: [14 * 60, 20 * 60],
    4: [14 * 60, 20 * 60],
    5: [12 * 60, 22 * 60],
    6: [10 * 60, 22 * 60],
    0: [10 * 60, 20 * 60]
  };
  var DAY_NAMES = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  var WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
  var SLOT_STEP = 30;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fmt(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
  }

  /* ---------- Header & Navigation ---------- */
  var header = document.getElementById("header");
  var nav = document.getElementById("mainNav");
  var toggle = document.getElementById("menuToggle");

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("is-open") && !header.contains(e.target)) setMenu(false);
  });
  window.matchMedia("(min-width: 961px)").addEventListener("change", function (mq) {
    if (mq.matches) setMenu(false);
  });

  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Bahnen ---------- */
  var list = document.getElementById("holes");
  var frag = document.createDocumentFragment();
  HOLES.forEach(function (h, i) {
    var li = document.createElement("li");
    li.className = "hole";
    li.dataset.level = h.level;

    var num = document.createElement("span");
    num.className = "hole__num";
    num.textContent = String(i + 1);
    num.setAttribute("aria-label", "Bahn " + (i + 1));

    var name = document.createElement("h3");
    name.className = "hole__name";
    name.textContent = h.name;

    var desc = document.createElement("p");
    desc.className = "hole__desc";
    desc.textContent = h.desc;

    var meta = document.createElement("div");
    meta.className = "hole__meta";
    var par = document.createElement("span");
    par.className = "tag";
    par.textContent = "Par " + h.par;
    var lvl = document.createElement("span");
    lvl.className = "tag tag--" + h.level;
    lvl.textContent = h.level.charAt(0).toUpperCase() + h.level.slice(1);
    meta.append(par, lvl);

    li.append(num, name, desc, meta);
    frag.appendChild(li);
  });
  list.appendChild(frag);

  var counts = { alle: HOLES.length, leicht: 0, mittel: 0, schwer: 0 };
  HOLES.forEach(function (h) { counts[h.level]++; });
  document.querySelectorAll("[data-count]").forEach(function (el) {
    el.textContent = counts[el.dataset.count];
  });

  var chips = document.querySelectorAll(".chip");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", String(on));
      });
      list.querySelectorAll(".hole").forEach(function (li) {
        var show = f === "alle" || li.dataset.level === f;
        li.hidden = !show;
        if (show && !reduceMotion) {
          li.style.animation = "none";
          void li.offsetWidth;
          li.style.animation = "";
        }
      });
    });
  });

  /* ---------- Öffnungszeiten ---------- */
  var tbody = document.getElementById("hoursBody");
  var now = new Date();
  var today = now.getDay();

  WEEK_ORDER.forEach(function (d) {
    var tr = document.createElement("tr");
    if (d === today) tr.className = "is-today";
    var th = document.createElement("th");
    th.scope = "row";
    th.textContent = DAY_NAMES[d];
    if (d === today) {
      var tag = document.createElement("span");
      tag.className = "today-tag";
      tag.textContent = "Heute";
      th.appendChild(tag);
    }
    var td = document.createElement("td");
    td.textContent = HOURS[d] ? fmt(HOURS[d][0]) + " – " + fmt(HOURS[d][1]) + " Uhr" : "geschlossen";
    tr.append(th, td);
    tbody.appendChild(tr);
  });

  function nextOpening(date) {
    for (var i = 0; i < 8; i++) {
      var d = (date.getDay() + i) % 7;
      var mins = date.getHours() * 60 + date.getMinutes();
      var slot = HOURS[d];
      if (!slot) continue;
      if (i === 0 && mins >= slot[0]) continue;
      var when = i === 0 ? "heute" : i === 1 ? "morgen" : "am " + DAY_NAMES[d];
      return when + " um " + fmt(slot[0]) + " Uhr";
    }
    return null;
  }

  function updateStatus() {
    var d = new Date();
    var mins = d.getHours() * 60 + d.getMinutes();
    var slot = HOURS[d.getDay()];
    var open = !!slot && mins >= slot[0] && mins < slot[1];
    var text;
    if (open) {
      text = "Jetzt geöffnet · bis " + fmt(slot[1]) + " Uhr";
    } else {
      var next = nextOpening(d);
      text = "Gerade geschlossen" + (next ? " · öffnet " + next : "");
    }
    [["statusPill", "statusText"], ["statusPill2", "statusText2"]].forEach(function (ids) {
      var pill = document.getElementById(ids[0]);
      pill.classList.toggle("is-open", open);
      pill.classList.toggle("is-closed", !open);
      document.getElementById(ids[1]).textContent = text;
    });
  }
  updateStatus();
  setInterval(updateStatus, 60 * 1000);

  /* ---------- Reservierungsformular ---------- */
  var form = document.getElementById("bookingForm");
  var dateInput = document.getElementById("date");
  var timeSelect = document.getElementById("time");
  var people = document.getElementById("people");
  var success = document.getElementById("formSuccess");

  function isoDate(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }
  function parseISO(s) {
    var p = s.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  dateInput.min = isoDate(now);

  function fillSlots() {
    var prev = timeSelect.value;
    timeSelect.length = 1;
    if (!dateInput.value) {
      timeSelect.options[0].textContent = "Erst Datum wählen";
      return;
    }
    var d = parseISO(dateInput.value);
    var slot = HOURS[d.getDay()];
    var isToday = isoDate(d) === isoDate(new Date());
    var nowMins = new Date().getHours() * 60 + new Date().getMinutes();
    var added = 0;
    if (slot) {
      // Letzter Start 60 Minuten vor Schluss
      for (var t = slot[0]; t <= slot[1] - 60; t += SLOT_STEP) {
        if (isToday && t <= nowMins) continue;
        var o = document.createElement("option");
        o.value = o.textContent = fmt(t);
        timeSelect.appendChild(o);
        added++;
      }
    }
    timeSelect.options[0].textContent = added ? "Bitte wählen" : "Keine Zeiten frei";
    if (prev && Array.prototype.some.call(timeSelect.options, function (o) { return o.value === prev; })) {
      timeSelect.value = prev;
    }
  }
  dateInput.addEventListener("change", fillSlots);
  fillSlots();

  document.querySelectorAll(".stepper__btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var v = parseInt(people.value, 10) || 0;
      v = Math.min(40, Math.max(1, v + parseInt(btn.dataset.step, 10)));
      people.value = v;
      clearError(people);
    });
  });

  function setError(input, msg) {
    var field = input.closest(".field");
    var err = document.getElementById(input.id + "-error");
    field.classList.add("has-error");
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", err.id);
    err.textContent = msg;
  }
  function clearError(input) {
    var field = input.closest(".field");
    var err = document.getElementById(input.id + "-error");
    if (!err) return;
    field.classList.remove("has-error");
    input.removeAttribute("aria-invalid");
    err.textContent = "";
  }

  var validators = {
    name: function (v) { return v.trim().length >= 2 ? "" : "Bitte gib deinen Namen an."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Bitte gib eine gültige E-Mail-Adresse an."; },
    date: function (v) {
      if (!v) return "Bitte wähle ein Datum.";
      if (v < dateInput.min) return "Das Datum liegt in der Vergangenheit.";
      if (!HOURS[parseISO(v).getDay()]) return "An diesem Tag haben wir geschlossen.";
      return "";
    },
    time: function (v) { return v ? "" : "Bitte wähle eine Uhrzeit."; },
    people: function (v) {
      var n = Number(v);
      if (!Number.isInteger(n) || n < 1) return "Mindestens eine Person.";
      if (n > 40) return "Für mehr als 40 Personen schreib uns bitte eine E-Mail.";
      return "";
    }
  };

  Object.keys(validators).forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener("input", function () { clearError(el); });
    el.addEventListener("change", function () { clearError(el); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    success.hidden = true;
    var firstInvalid = null;
    Object.keys(validators).forEach(function (id) {
      var el = document.getElementById(id);
      var msg = validators[id](el.value);
      if (msg) {
        setError(el, msg);
        if (!firstInvalid) firstInvalid = el;
      } else {
        clearError(el);
      }
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    var d = parseISO(dateInput.value);
    var dateText = d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
    var n = Number(people.value);
    var firstName = document.getElementById("name").value.trim().split(/\s+/)[0];
    success.textContent = "Danke, " + firstName + "! Deine Anfrage für " + n + (n === 1 ? " Person" : " Personen") +
      " am " + dateText + " um " + timeSelect.value + " Uhr ist eingegangen. Wir melden uns per E-Mail.";
    success.hidden = false;
    success.focus();
    form.reset();
    people.value = 2;
    fillSlots();
  });

  /* ---------- Einblenden beim Scrollen ---------- */
  if (!reduceMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  }

  document.getElementById("year").textContent = new Date().getFullYear();
})();
