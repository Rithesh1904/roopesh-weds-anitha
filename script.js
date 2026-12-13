(function () {
  "use strict";

  var cfg = window.INVITATION_CONFIG;
  if (!cfg) return;

  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }
  window.scrollTo(0, 0);

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el && typeof value === "string") {
      el.textContent = value;
    }
  }

  function isNonEmpty(str) {
    return typeof str === "string" && str.trim().length > 0;
  }

  function isSafeHttpUrl(url) {
    if (!isNonEmpty(url)) return false;
    try {
      var parsed = new URL(url, window.location.href);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch (_) {
      return false;
    }
  }

  /* ========================================================================
     Theme, Language, Direction & Color Tokens
     ======================================================================== */
  function applyThemeAndLocale() {
    var root = document.documentElement;
    var theme = cfg.theme === "starlight" ? "starlight" : "ruby";
    root.setAttribute("data-theme", theme);
    root.setAttribute("lang", isNonEmpty(cfg.language) ? cfg.language : "en");
    root.setAttribute("dir", cfg.direction === "rtl" ? "rtl" : "ltr");

    var colorMap = {
      bgPrimary: "--bg-primary",
      bgSecondary: "--bg-secondary",
      accent: "--accent",
      gold: "--gold",
      paper: "--paper",
      inkOnDark: "--ink-dark",
      inkOnPaper: "--ink-paper"
    };
    if (cfg.colors) {
      Object.keys(colorMap).forEach(function (key) {
        if (isNonEmpty(cfg.colors[key])) {
          root.style.setProperty(colorMap[key], cfg.colors[key].trim());
        }
      });
    }
  }

  /* ========================================================================
     Couple Names & Timezone-Accurate Date Utilities
     ======================================================================== */
  function getOrderedCouple() {
    var groom = (cfg.couple && cfg.couple.groomName) || "";
    var bride = (cfg.couple && cfg.couple.brideName) || "";
    var conj = (cfg.couple && cfg.couple.conjunction) || "&";
    var first = cfg.couple && cfg.couple.displayOrder === "brideFirst" ? bride : groom;
    var second = cfg.couple && cfg.couple.displayOrder === "brideFirst" ? groom : bride;
    return {
      first: first,
      second: second,
      conjunction: conj,
      full: [first, conj, second].filter(isNonEmpty).join(" "),
      monogram:
        cfg.opening && isNonEmpty(cfg.opening.monogram)
          ? cfg.opening.monogram
          : (first[0] || "") + " " + conj + " " + (second[0] || "")
    };
  }

  function parseEventParts() {
    var dateParts = String((cfg.event && cfg.event.date) || "2026-12-28")
      .split("-")
      .map(Number);
    var startParts = String((cfg.event && cfg.event.startTime) || "09:00")
      .split(":")
      .map(Number);
    var endParts = String((cfg.event && cfg.event.endTime) || "11:30")
      .split(":")
      .map(Number);

    return {
      year: dateParts[0] || 2026,
      month: dateParts[1] || 12,
      day: dateParts[2] || 28,
      startHour: isNaN(startParts[0]) ? 9 : startParts[0],
      startMinute: isNaN(startParts[1]) ? 0 : startParts[1],
      endHour: isNaN(endParts[0]) ? 11 : endParts[0],
      endMinute: isNaN(endParts[1]) ? 30 : endParts[1],
      timeZone: cfg.event && isNonEmpty(cfg.event.timeZone) ? cfg.event.timeZone : "UTC"
    };
  }

  function getPartsInTimeZone(dateObj, timeZone) {
    var formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    });
    var parts = formatter.formatToParts(dateObj);
    var map = {};
    parts.forEach(function (p) {
      if (p.type !== "literal") {
        map[p.type] = Number(p.value);
      }
    });
    return map;
  }

  function zonedWallTimeToUtcMs(year, month, day, hour, minute, timeZone) {
    try {
      var utcGuess = Date.UTC(year, month - 1, day, hour, minute, 0);
      var p1 = getPartsInTimeZone(new Date(utcGuess), timeZone);
      var asUtc1 = Date.UTC(p1.year, p1.month - 1, p1.day, p1.hour, p1.minute, p1.second);
      var candidate = utcGuess - (asUtc1 - utcGuess);

      var p2 = getPartsInTimeZone(new Date(candidate), timeZone);
      var asUtc2 = Date.UTC(p2.year, p2.month - 1, p2.day, p2.hour, p2.minute, p2.second);
      var targetUtc = Date.UTC(year, month - 1, day, hour, minute, 0);
      return candidate + (targetUtc - asUtc2);
    } catch (_) {
      return Date.UTC(year, month - 1, day, hour, minute, 0);
    }
  }

  function formatEventDisplay() {
    var parts = parseEventParts();
    var lang = isNonEmpty(cfg.language) ? cfg.language : "en";
    var startMs = zonedWallTimeToUtcMs(
      parts.year,
      parts.month,
      parts.day,
      parts.startHour,
      parts.startMinute,
      parts.timeZone
    );
    var startDate = new Date(startMs);

    var longDate = new Intl.DateTimeFormat(lang, {
      timeZone: parts.timeZone,
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(startDate);

    var shortDate = new Intl.DateTimeFormat(lang, {
      timeZone: parts.timeZone,
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(startDate);

    var monthName = new Intl.DateTimeFormat(lang, {
      timeZone: parts.timeZone,
      month: "long"
    }).format(startDate);

    var timeStr = new Intl.DateTimeFormat(lang, {
      timeZone: parts.timeZone,
      hour: "numeric",
      minute: "2-digit"
    }).format(startDate);

    var dottedDate =
      String(parts.day).padStart(2, "0") +
      " · " +
      String(parts.month).padStart(2, "0") +
      " · " +
      parts.year;

    var tzLabel =
      cfg.event && isNonEmpty(cfg.event.timeZoneLabel)
        ? cfg.event.timeZoneLabel
        : "";

    return {
      parts: parts,
      startMs: startMs,
      longDate: longDate,
      shortDate: shortDate,
      monthName: monthName,
      dottedDate: dottedDate,
      dateTimeLine: tzLabel ? longDate + " · " + timeStr + " " + tzLabel : longDate + " · " + timeStr
    };
  }

  /* ========================================================================
     Hydrate Core Content
     ======================================================================== */
  function hydrateCoreText(couple, eventDisplay) {
    document.title = couple.full + " — " + ((cfg.event && cfg.event.typeLabel) || "Invitation");

    setText("opening-top-notice", cfg.opening && cfg.opening.topNotice);
    setText("opening-crest-label", cfg.opening && cfg.opening.crestLabel);
    setText("opening-monogram", couple.monogram);
    setText(
      "opening-couple-line",
      cfg.opening && isNonEmpty(cfg.opening.coupleLine) ? cfg.opening.coupleLine : couple.full
    );
    setText("opening-prompt-title", cfg.opening && cfg.opening.promptTitle);
    setText("opening-prompt-sub", cfg.opening && cfg.opening.promptSub);
    setText("open-btn-text", cfg.opening && cfg.opening.openButtonLabel);
    setText("skip-opening-btn", cfg.opening && cfg.opening.skipButtonLabel);

    setText("hero-invitation-line", cfg.event && cfg.event.invitationLine);
    setText("hero-name-first", couple.first);
    setText("hero-conjunction", couple.conjunction);
    setText("hero-name-second", couple.second);
    setText("hero-invite-sub", cfg.event && cfg.event.inviteSubtitle);
    setText("hero-date-dots", eventDisplay.dottedDate);

    var heroNamesEl = document.querySelector(".hero-names");
    if (heroNamesEl) {
      heroNamesEl.setAttribute("aria-label", couple.full);
    }

    var venueSummary = [cfg.venue && cfg.venue.name, cfg.venue && cfg.venue.address]
      .filter(isNonEmpty)
      .join(", ");
    setText("hero-venue-summary", venueSummary);
    setText("hero-scroll-label", cfg.hero && cfg.hero.scrollCueLabel);

    var stageImg = document.getElementById("hero-stage-image");
    if (stageImg && cfg.media) {
      if (isNonEmpty(cfg.media.stageCoupleImage)) {
        stageImg.src = cfg.media.stageCoupleImage.trim();
        stageImg.alt = cfg.media.stageCoupleAlt || couple.full;
        stageImg.hidden = false;
        stageImg.addEventListener("error", function () {
          stageImg.hidden = true;
        });
      } else {
        stageImg.hidden = true;
      }
    }

    var silkImg = document.getElementById("silk-backdrop-img");
    if (silkImg && cfg.media) {
      if (isNonEmpty(cfg.media.silkBackdropImage)) {
        silkImg.src = cfg.media.silkBackdropImage.trim();
        silkImg.hidden = false;
        silkImg.addEventListener("error", function () {
          silkImg.hidden = true;
        });
      } else {
        silkImg.hidden = true;
      }
    }

    // Letter
    setText("letter-heading", cfg.letter && cfg.letter.salutation);
    var letterBody = document.getElementById("letter-paragraphs");
    if (letterBody && cfg.letter && Array.isArray(cfg.letter.paragraphs)) {
      letterBody.textContent = "";
      cfg.letter.paragraphs.forEach(function (paraText) {
        if (isNonEmpty(paraText)) {
          var p = document.createElement("p");
          p.textContent = paraText;
          letterBody.appendChild(p);
        }
      });
    }
    setText("letter-closing", cfg.letter && cfg.letter.closingPhrase);
    setText(
      "letter-signature",
      cfg.letter && isNonEmpty(cfg.letter.signature) ? cfg.letter.signature : couple.full
    );
    var letterFamEl = document.getElementById("letter-families");
    if (letterFamEl) {
      var letterFamText = cfg.letter && cfg.letter.familiesLine;
      if (isNonEmpty(letterFamText)) {
        letterFamEl.textContent = letterFamText;
        letterFamEl.hidden = false;
      } else {
        letterFamEl.hidden = true;
      }
    }

    // Ivory & Ruby Wax-Seal Keepsake Date Section
    setText("date-eyebrow", cfg.dateSection && cfg.dateSection.eyebrow);
    setText("date-heading", cfg.dateSection && cfg.dateSection.sectionTitle);
    setText("pass-monogram", couple.monogram);
    var monthYearEl = document.querySelector(".ivory-date-month");
    if (monthYearEl) {
      monthYearEl.textContent = eventDisplay.monthName.toUpperCase() + " · " + String(eventDisplay.parts.year);
    }
    setText("reel-day", String(eventDisplay.parts.day));
    setText("pass-eve-label", cfg.dateSection && cfg.dateSection.eveLabel);
    setText("pass-day-label", cfg.dateSection && cfg.dateSection.dayLabel);
    setText("pass-seal-code", cfg.dateSection && cfg.dateSection.sealCode);
    setText("date-readable", eventDisplay.dateTimeLine);
    setText("add-to-calendar-btn", cfg.dateSection && cfg.dateSection.addToCalendarLabel);

    if (cfg.dateSection && cfg.dateSection.countdownLabels) {
      setText("cd-days-label", cfg.dateSection.countdownLabels.days);
      setText("cd-hours-label", cfg.dateSection.countdownLabels.hours);
      setText("cd-minutes-label", cfg.dateSection.countdownLabels.minutes);
      setText("cd-seconds-label", cfg.dateSection.countdownLabels.seconds);
    }

    // Closing with "& Families"
    setText("closing-eyebrow", cfg.closing && cfg.closing.eyebrow);
    setText("closing-message", cfg.closing && cfg.closing.message);
    setText(
      "closing-signoff",
      cfg.closing && isNonEmpty(cfg.closing.signOff) ? cfg.closing.signOff : couple.full
    );
    var famEl = document.getElementById("closing-families");
    if (famEl) {
      var famText = cfg.closing && cfg.closing.familiesLine;
      if (isNonEmpty(famText)) {
        famEl.textContent = famText;
        famEl.hidden = false;
      } else {
        famEl.hidden = true;
      }
    }
    setText("closing-date", eventDisplay.shortDate);

    var compWrap = document.getElementById("closing-compliments");
    if (compWrap) {
      var compNames = cfg.closing && cfg.closing.complimentsNames;
      if (isNonEmpty(compNames)) {
        setText("closing-compliments-label", cfg.closing.complimentsLabel);
        setText("closing-compliments-names", compNames);
        compWrap.hidden = false;
      } else {
        compWrap.hidden = true;
      }
    }
  }

  /* ========================================================================
     Cinematic Suspenseful Save the Date Reveal & Printed Month Calendar
     ======================================================================== */
  function renderCalendarMonth(year, month, selectedDay, animateMark) {
    var lang = isNonEmpty(cfg.language) ? cfg.language : "en";
    var weekStartsOn = cfg.event && cfg.event.weekStartsOn === 1 ? 1 : 0;

    var monthAnchor = new Date(Date.UTC(year, month - 1, 15));
    var monthName = new Intl.DateTimeFormat(lang, {
      timeZone: "UTC",
      month: "long"
    }).format(monthAnchor);

    setText("calendar-month-label", monthName);
    setText("calendar-year-label", String(year));

    var weekdaysRow = document.getElementById("calendar-weekdays");
    var gridBody = document.getElementById("calendar-grid");
    if (!weekdaysRow || !gridBody) return;

    if (weekdaysRow.children.length === 0) {
      for (var w = 0; w < 7; w++) {
        var dayIdx = (weekStartsOn + w) % 7;
        var sampleDate = new Date(Date.UTC(2024, 0, 7 + dayIdx));
        var th = document.createElement("th");
        th.scope = "col";
        th.textContent = new Intl.DateTimeFormat(lang, {
          timeZone: "UTC",
          weekday: "short"
        }).format(sampleDate);
        weekdaysRow.appendChild(th);
      }
    }

    var firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    var leadingEmpty = (firstWeekday - weekStartsOn + 7) % 7;
    var daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

    gridBody.textContent = "";
    var currentRow = document.createElement("tr");
    for (var i = 0; i < leadingEmpty; i++) {
      currentRow.appendChild(document.createElement("td"));
    }

    for (var day = 1; day <= daysInMonth; day++) {
      if (currentRow.children.length === 7) {
        gridBody.appendChild(currentRow);
        currentRow = document.createElement("tr");
      }
      var td = document.createElement("td");
      var span = document.createElement("span");
      span.className = "calendar-day-num";
      span.textContent = String(day);

      if (selectedDay && day === selectedDay - 1 && month === 12 && year === 2026) {
        td.className = "calendar-day-eve";
        td.setAttribute("aria-label", day + " — Reception Function");
      }

      if (selectedDay && day === selectedDay) {
        td.className = animateMark ? "calendar-day-selected is-marking" : "calendar-day-selected";
        td.setAttribute("aria-current", "date");
        td.setAttribute(
          "aria-label",
          day + " — " + ((cfg.event && cfg.event.typeLabel) || "Event day")
        );

        var svgNS = "http://www.w3.org/2000/svg";
        var ringSvg = document.createElementNS(svgNS, "svg");
        ringSvg.setAttribute("class", "calendar-mark-svg");
        ringSvg.setAttribute("viewBox", "0 0 44 44");
        ringSvg.setAttribute("aria-hidden", "true");
        var circle = document.createElementNS(svgNS, "circle");
        circle.setAttribute("class", "calendar-mark-circle");
        circle.setAttribute("cx", "22");
        circle.setAttribute("cy", "22");
        circle.setAttribute("r", "19");
        ringSvg.appendChild(circle);
        span.appendChild(ringSvg);
      }

      td.appendChild(span);
      currentRow.appendChild(td);
    }

    while (currentRow.children.length > 0 && currentRow.children.length < 7) {
      currentRow.appendChild(document.createElement("td"));
    }
    if (currentRow.children.length > 0) {
      gridBody.appendChild(currentRow);
    }
  }

  function renderCalendar(parts) {
    renderCalendarMonth(parts.year, parts.month, parts.day, false);
  }

  function setupCinematicDateReveal(eventDisplay) {
    var parts = eventDisplay.parts;
    var dateSection = document.getElementById("date-section");
    var stageEl = document.getElementById("date-cinema-stage");
    var reelDayEl = document.getElementById("reel-day");

    if (!dateSection || !stageEl) return;

    if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
      stageEl.classList.add("is-pass-revealed");
      if (reelDayEl) reelDayEl.textContent = String(parts.day).padStart(2, "0");
      return;
    }

    var targetDay = parts.day;
    var daySteps = [
      Math.max(1, targetDay - 5),
      Math.max(1, targetDay - 3),
      Math.max(1, targetDay - 2),
      Math.max(1, targetDay - 1),
      targetDay
    ];

    var played = false;
    var observer = new IntersectionObserver(
      function (entries) {
        if (document.documentElement.classList.contains("gate-active")) return;
        if (!entries[0].isIntersecting || played) return;
        played = true;
        observer.unobserve(dateSection);
        stageEl.classList.add("is-pass-revealed");

        var idx = 0;
        function stepDay() {
          if (reelDayEl) {
            reelDayEl.textContent = String(daySteps[idx]).padStart(2, "0");
          }
          if (idx >= daySteps.length - 1) return;
          idx += 1;
          window.setTimeout(stepDay, 180 + idx * 55);
        }

        stepDay();
      },
      { threshold: 0.22 }
    );

    observer.observe(dateSection);
  }

  /* ========================================================================
     Countdown Timer (never negative numbers)
     ======================================================================== */
  function startCountdown(eventDisplay) {
    var gridEl = document.getElementById("countdown-grid");
    var msgEl = document.getElementById("countdown-status-msg");
    if (!gridEl || !msgEl) return;

    var parts = eventDisplay.parts;
    var serverOffsetMs = 0;
    var endOfEventDayMs =
      zonedWallTimeToUtcMs(
        parts.year,
        parts.month,
        parts.day,
        23,
        59,
        parts.timeZone
      ) + 59999;

    function tick() {
      var nowMs = Date.now() + serverOffsetMs;
      var diffMs = eventDisplay.startMs - nowMs;

      if (diffMs > 0) {
        var totalSeconds = Math.floor(diffMs / 1000);
        var days = Math.floor(totalSeconds / 86400);
        var hours = Math.floor((totalSeconds % 86400) / 3600);
        var minutes = Math.floor((totalSeconds % 3600) / 60);
        var seconds = totalSeconds % 60;

        setText("cd-days", String(Math.max(0, days)));
        setText("cd-hours", String(Math.max(0, hours)).padStart(2, "0"));
        setText("cd-minutes", String(Math.max(0, minutes)).padStart(2, "0"));
        setText("cd-seconds", String(Math.max(0, seconds)).padStart(2, "0"));
        gridEl.hidden = false;
        msgEl.hidden = true;
        return;
      }

      gridEl.hidden = true;
      msgEl.hidden = false;

      var nowParts;
      try {
        nowParts = getPartsInTimeZone(new Date(nowMs), parts.timeZone);
      } catch (_) {
        nowParts = null;
      }

      var isSameEventDay =
        nowParts &&
        nowParts.year === parts.year &&
        nowParts.month === parts.month &&
        nowParts.day === parts.day;

      if (isSameEventDay || nowMs <= endOfEventDayMs) {
        msgEl.textContent =
          (cfg.dateSection && cfg.dateSection.eventDayMessage) ||
          "Today we celebrate together.";
      } else {
        msgEl.textContent =
          (cfg.dateSection && cfg.dateSection.pastEventMessage) ||
          "Celebrated with gratitude and joy.";
      }
    }

    if (
      typeof window.fetch === "function" &&
      (window.location.protocol === "https:" || window.location.protocol === "http:")
    ) {
      window
        .fetch(window.location.href, { method: "HEAD", cache: "no-store" })
        .then(function (resp) {
          var dateHdr = resp && resp.headers && resp.headers.get("date");
          if (!dateHdr) return;
          var serverMs = Date.parse(dateHdr);
          if (!isNaN(serverMs)) {
            var delta = serverMs - Date.now();
            // Only apply offset if device clock differs noticeably (> 60s)
            if (Math.abs(delta) > 60000) {
              serverOffsetMs = delta;
              tick();
            }
          }
        })
        .catch(function () {});
    }

    tick();
    window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) tick();
    });
  }

  /* ========================================================================
     RFC 5545 .ics Calendar Export
     ======================================================================== */
  function escapeIcsText(str) {
    return String(str || "")
      .replace(/\\/g, "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function toIcsUtcString(ms) {
    var d = new Date(ms);
    var pad = function (n) {
      return String(n).padStart(2, "0");
    };
    return (
      d.getUTCFullYear() +
      pad(d.getUTCMonth() + 1) +
      pad(d.getUTCDate()) +
      "T" +
      pad(d.getUTCHours()) +
      pad(d.getUTCMinutes()) +
      pad(d.getUTCSeconds()) +
      "Z"
    );
  }

  function buildIcsContent(couple, eventDisplay) {
    var p = eventDisplay.parts;
    var startMs = eventDisplay.startMs;
    var endMs = zonedWallTimeToUtcMs(
      p.year,
      p.month,
      p.day,
      p.endHour,
      p.endMinute,
      p.timeZone
    );
    if (endMs <= startMs) {
      endMs = startMs + 2 * 60 * 60 * 1000;
    }

    var summary =
      cfg.event && isNonEmpty(cfg.event.calendarTitle)
        ? cfg.event.calendarTitle
        : couple.full;
    var location = [cfg.venue && cfg.venue.name, cfg.venue && cfg.venue.address]
      .filter(isNonEmpty)
      .join(", ");
    var description = (cfg.event && cfg.event.calendarDescription) || "";

    var uid =
      (cfg.event && cfg.event.date ? cfg.event.date : "event") +
      "-" +
      couple.first.toLowerCase().replace(/[^a-z0-9]/g, "") +
      "-" +
      couple.second.toLowerCase().replace(/[^a-z0-9]/g, "") +
      "@invitation.local";

    var lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Editorial Invitation//Wedding Calendar//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:" + uid,
      "DTSTAMP:" + toIcsUtcString(Date.now()),
      "DTSTART:" + toIcsUtcString(startMs),
      "DTEND:" + toIcsUtcString(endMs),
      "SUMMARY:" + escapeIcsText(summary),
      "LOCATION:" + escapeIcsText(location),
      "DESCRIPTION:" + escapeIcsText(description),
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR"
    ];

    return lines.join("\r\n") + "\r\n";
  }

  function setupCalendarDownload(couple, eventDisplay) {
    var btn = document.getElementById("add-to-calendar-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var icsText = buildIcsContent(couple, eventDisplay);
      var blob = new Blob([icsText], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download =
        cfg.ui && isNonEmpty(cfg.ui.calendarFileName)
          ? cfg.ui.calendarFileName
          : "wedding-invitation.ics";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1500);
    });
  }

  /* ========================================================================
     One-by-One Scroll-Revealed Crossing Timeline
     ======================================================================== */
  function createTimelineIcon(iconName) {
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 48 48");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.4");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    function addPath(d, fill) {
      var p = document.createElementNS(svgNS, "path");
      p.setAttribute("d", d);
      if (fill) p.setAttribute("fill", fill);
      svg.appendChild(p);
    }

    // Outer filigree ring details
    var outerCircle = document.createElementNS(svgNS, "circle");
    outerCircle.setAttribute("cx", "24");
    outerCircle.setAttribute("cy", "24");
    outerCircle.setAttribute("r", "21");
    outerCircle.setAttribute("stroke", "rgba(217,180,124,0.38)");
    outerCircle.setAttribute("stroke-dasharray", "2 3");
    svg.appendChild(outerCircle);

    if (iconName === "church") {
      // Historic church arches + spire cross + twin bells
      addPath("M24 8v6M21 11h6");
      addPath("M13 38V22l11-8 11 8v16");
      addPath("M19 38v-8a5 5 0 0 1 10 0v8");
      addPath("M10 38h28");
      addPath("M16 25h2M30 25h2");
    } else if (iconName === "garland") {
      // Interlocking wedding rings + floral crown
      addPath("M19 29a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z");
      addPath("M29 29a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z");
      addPath("M24 12l1.6 3.2 3.5.5-2.5 2.4.6 3.5L24 20l-3.2 1.6.6-3.5-2.5-2.4 3.5-.5z", "rgba(217,180,124,0.28)");
      addPath("M15 35q9 4 18 0");
    } else if (iconName === "blessings") {
      // Ornate portrait heart frame + laurel stems
      addPath("M24 35s-10-6.2-10-13.5A5.5 5.5 0 0 1 24 18a5.5 5.5 0 0 1 10 3.5C34 28.8 24 35 24 35z", "rgba(217,180,124,0.16)");
      addPath("M12 31q-3-7 1-14M36 31q3-7-1-14");
      addPath("M24 11v2");
    } else {
      // Ornate hanging reception lantern + warm flame glow
      addPath("M24 7v4M18 11h12");
      addPath("M17 15h14l2 14a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3l2-14z");
      addPath("M24 19c2 2.5 2 5 0 7-2-2-2-4.5 0-7z", "rgba(217,180,124,0.45)");
      addPath("M19 36h10");
    }
    return svg;
  }

  function renderSchedule() {
    var section = document.getElementById("schedule-section");
    var list = document.getElementById("schedule-timeline");
    var noteEl = document.getElementById("schedule-note");
    if (!section || !list) return;

    var items =
      cfg.schedule && cfg.schedule.enabled && Array.isArray(cfg.schedule.items)
        ? cfg.schedule.items.filter(function (item) {
            return item && (isNonEmpty(item.time) || isNonEmpty(item.title));
          })
        : [];

    if (items.length === 0) {
      section.hidden = true;
      return;
    }

    section.hidden = false;
    setText("schedule-eyebrow", cfg.schedule.eyebrow);
    setText("schedule-heading", cfg.schedule.sectionTitle);
    if (noteEl) {
      if (isNonEmpty(cfg.schedule.note)) {
        noteEl.textContent = cfg.schedule.note;
        noteEl.hidden = false;
      } else {
        noteEl.hidden = true;
      }
    }

    list.textContent = "";
    items.forEach(function (entry, index) {
      var li = document.createElement("li");
      li.className = "itinerary-card-row";

      var node = document.createElement("span");
      node.className = "itinerary-node";
      node.setAttribute("aria-hidden", "true");

      var card = document.createElement("article");
      card.className = "itinerary-card";

      var numSpan = document.createElement("span");
      numSpan.className = "itinerary-num";
      numSpan.setAttribute("aria-hidden", "true");
      numSpan.textContent = isNonEmpty(entry.stepNum)
        ? entry.stepNum
        : String(index + 1).padStart(2, "0");
      card.appendChild(numSpan);

      var header = document.createElement("div");
      header.className = "itinerary-header";

      var medallion = document.createElement("span");
      medallion.className = "itinerary-medallion";
      medallion.setAttribute("aria-hidden", "true");
      medallion.appendChild(createTimelineIcon(entry.icon));
      header.appendChild(medallion);

      var meta = document.createElement("div");
      meta.className = "itinerary-meta";

      if (isNonEmpty(entry.dayLabel)) {
        var daySpan = document.createElement("span");
        daySpan.className = "itinerary-day-label";
        daySpan.textContent = entry.dayLabel;
        meta.appendChild(daySpan);
      }

      if (isNonEmpty(entry.time)) {
        var timeSpan = document.createElement("span");
        timeSpan.className = "itinerary-time";
        timeSpan.textContent = entry.time;
        meta.appendChild(timeSpan);
      }

      header.appendChild(meta);
      card.appendChild(header);

      if (isNonEmpty(entry.title)) {
        var titleEl = document.createElement("h3");
        titleEl.className = "itinerary-title";
        titleEl.textContent = entry.title;
        card.appendChild(titleEl);
      }

      var dividerRule = document.createElement("span");
      dividerRule.className = "itinerary-rule";
      dividerRule.setAttribute("aria-hidden", "true");
      card.appendChild(dividerRule);

      if (isNonEmpty(entry.description)) {
        var descEl = document.createElement("p");
        descEl.className = "itinerary-desc";
        descEl.textContent = entry.description;
        card.appendChild(descEl);
      }

      if (isNonEmpty(entry.venue)) {
        var venueEl = document.createElement("span");
        venueEl.className = "itinerary-venue";
        venueEl.textContent = entry.venue;
        card.appendChild(venueEl);
      }

      li.appendChild(node);
      li.appendChild(card);
      list.appendChild(li);
    });
  }

  function setupTimelineScrollReveal() {
    var items = document.querySelectorAll("#schedule-timeline .itinerary-card-row");
    var spine = document.getElementById("timeline-spine");
    if (!items.length) return;

    if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
      items.forEach(function (li) {
        li.classList.add("is-item-visible");
      });
      if (spine) spine.style.setProperty("--spine-progress", "1");
      return;
    }

    if (spine) spine.style.setProperty("--spine-progress", "0.08");
    var revealedCount = 0;

    var itemObserver = new IntersectionObserver(
      function (entries) {
        if (document.documentElement.classList.contains("gate-active")) return;
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !entry.target.classList.contains("is-item-visible")) {
            entry.target.classList.add("is-item-visible");
            itemObserver.unobserve(entry.target);
            revealedCount += 1;
            if (spine) {
              var ratio = Math.min(1, revealedCount / items.length);
              spine.style.setProperty("--spine-progress", ratio.toFixed(2));
            }
          }
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -20px 0px" }
    );

    items.forEach(function (li) {
      itemObserver.observe(li);
    });
  }

  /* Twinkling Stars + Subtle Golden Sparkler / Cracker Bursts Behind Timeline */
  function startTimelineSparklerFx() {
    var canvas = document.getElementById("timeline-fx-canvas");
    var section = document.getElementById("schedule-section");
    if (!canvas || !canvas.getContext || !section || section.hidden || reducedMotionQuery.matches) {
      return;
    }

    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var stars = [];
    var bursts = [];
    var active = false;
    var tickCount = 0;

    function resize() {
      var rect = section.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || 720;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    for (var i = 0; i < 65; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.8 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.03 + Math.random() * 0.05,
        isCross: i % 6 === 0
      });
    }
    window.addEventListener("resize", resize);

    function spawnBurst() {
      var cx = width * (0.15 + Math.random() * 0.7);
      var cy = height * (0.15 + Math.random() * 0.7);
      var rays = 14 + Math.floor(Math.random() * 8);
      for (var k = 0; k < rays; k++) {
        var ang = (Math.PI * 2 * k) / rays + (Math.random() - 0.5) * 0.2;
        var spd = 0.9 + Math.random() * 1.7;
        bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          decay: 0.014 + Math.random() * 0.01,
          color: k % 3 === 0 ? "#fff4dc" : k % 2 === 0 ? "#d9b47c" : "#ff8da1"
        });
      }
    }

    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entries) {
        active = entries[0].isIntersecting;
      });
      obs.observe(section);
    }

    function frame() {
      if (active) {
        tickCount += 1;
        ctx.clearRect(0, 0, width, height);

        for (var i = 0; i < stars.length; i++) {
          var st = stars[i];
          st.phase += st.speed;
          var tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(st.phase));
          ctx.globalAlpha = tw * 0.75;
          ctx.fillStyle = st.isCross ? "#fff2d6" : "#d9b47c";
          ctx.beginPath();
          ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
          ctx.fill();
          if (st.isCross && tw > 0.7) {
            ctx.fillRect(st.x - st.r * 2.4, st.y - 0.45, st.r * 4.8, 0.9);
            ctx.fillRect(st.x - 0.45, st.y - st.r * 2.4, 0.9, st.r * 4.8);
          }
        }

        if (tickCount % 75 === 15 && bursts.length < 70) {
          spawnBurst();
        }

        for (var j = bursts.length - 1; j >= 0; j--) {
          var b = bursts[j];
          b.x += b.vx;
          b.y += b.vy;
          b.vy += 0.018;
          b.vx *= 0.985;
          b.life -= b.decay;
          if (b.life <= 0) {
            bursts.splice(j, 1);
            continue;
          }
          ctx.globalAlpha = b.life * 0.85;
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
  }

  /* ========================================================================
     Animated Dual-Venue Showcase
     ======================================================================== */
  function renderVenue() {
    var section = document.getElementById("venue-section");
    var grid = document.getElementById("venue-cards-grid");
    if (!section || !grid) return;

    var v = cfg.venue;
    var venueList =
      v && Array.isArray(v.items) && v.items.length
        ? v.items.filter(function (item) {
            return item && (isNonEmpty(item.name) || isNonEmpty(item.address));
          })
        : v && (isNonEmpty(v.name) || isNonEmpty(v.address))
          ? [v]
          : [];

    if (!v || !v.enabled || venueList.length === 0) {
      section.hidden = true;
      return;
    }

    section.hidden = false;
    setText("venue-eyebrow", v.eyebrow || v.sectionEyebrow);
    setText("venue-heading", v.sectionTitle);
    setText("venue-section-note", v.sectionNote || "");

    grid.textContent = "";
    venueList.forEach(function (item) {
      var card = document.createElement("article");
      card.className = "venue-showcase-card";

      if (isNonEmpty(item.image)) {
        var frame = document.createElement("div");
        frame.className = "venue-media-frame";

        var img = document.createElement("img");
        img.className = "venue-vignette-img";
        img.src = item.image.trim();
        img.alt = item.imageAlt || item.name || "Wedding venue";
        img.loading = "lazy";
        img.addEventListener("error", function () {
          frame.hidden = true;
        });
        frame.appendChild(img);

        if (isNonEmpty(item.badge)) {
          var badge = document.createElement("span");
          badge.className = "venue-badge";
          badge.textContent = item.badge;
          frame.appendChild(badge);
        }

        card.appendChild(frame);
      }

      var body = document.createElement("div");
      body.className = "venue-card-body";

      var nameEl = document.createElement("h3");
      nameEl.className = "venue-name";
      nameEl.textContent = item.name || "";
      body.appendChild(nameEl);

      if (isNonEmpty(item.address)) {
        var addrEl = document.createElement("p");
        addrEl.className = "venue-address";
        addrEl.textContent = item.address;
        body.appendChild(addrEl);
      }

      if (isNonEmpty(item.note)) {
        var noteEl = document.createElement("p");
        noteEl.className = "venue-note";
        noteEl.textContent = item.note;
        body.appendChild(noteEl);
      }

      var actions = document.createElement("div");
      actions.className = "venue-actions";
      var mapLink = document.createElement("a");
      mapLink.className = "btn btn-paper-accent";
      var query = [item.name, item.address].filter(isNonEmpty).join(", ");
      mapLink.href = isSafeHttpUrl(item.mapUrl)
        ? item.mapUrl.trim()
        : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
      mapLink.target = "_blank";
      mapLink.rel = "noopener noreferrer";
      mapLink.textContent = isNonEmpty(v.mapButtonLabel) ? v.mapButtonLabel : "Open map";
      actions.appendChild(mapLink);
      body.appendChild(actions);

      card.appendChild(body);
      grid.appendChild(card);
    });

    var embedWrap = document.getElementById("venue-embed-wrap");
    if (embedWrap) {
      embedWrap.textContent = "";
      if (isSafeHttpUrl(v.embedUrl)) {
        var iframe = document.createElement("iframe");
        iframe.src = v.embedUrl.trim();
        iframe.title = (v.name || "Venue") + " map";
        iframe.loading = "lazy";
        iframe.referrerPolicy = "no-referrer-when-downgrade";
        embedWrap.appendChild(iframe);
        embedWrap.hidden = false;
      } else {
        embedWrap.hidden = true;
      }
    }
  }

  function setupVenueScrollReveal() {
    var cards = document.querySelectorAll(".venue-showcase-card");
    if (!cards.length) return;

    if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
      cards.forEach(function (c) {
        c.classList.add("is-venue-visible");
      });
      return;
    }

    var obs = new IntersectionObserver(
      function (entries) {
        if (document.documentElement.classList.contains("gate-active")) return;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-venue-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -25px 0px" }
    );

    cards.forEach(function (c) {
      obs.observe(c);
    });
  }

  /* ========================================================================
     Humble Wishes & Celebratory Gift Shower Canvas
     ======================================================================== */
  function renderWishes() {
    var section = document.getElementById("wishes-section");
    if (!section) return;

    var w = cfg.wishes;
    if (!w || !w.enabled || !isNonEmpty(w.body)) {
      section.hidden = true;
      return;
    }

    section.hidden = false;
    setText("wishes-eyebrow", w.eyebrow);
    setText("wishes-heading", w.sectionTitle);
    setText("wishes-body", w.body);
    setText("wishes-footnote", w.footnote || "");
  }

  function startWishesGiftShower() {
    var canvas = document.getElementById("wishes-shower-canvas");
    var section = document.getElementById("wishes-section");
    if (!canvas || !canvas.getContext || !section || section.hidden || reducedMotionQuery.matches) {
      return;
    }

    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var items = [];
    var active = false;

    function resize() {
      var rect = section.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || 560;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    for (var i = 0; i < 46; i++) {
      var kind = i % 5 === 0 ? "gift" : i % 3 === 0 ? "petal" : "spark";
      items.push({
        kind: kind,
        x: Math.random() * width,
        y: Math.random() * height,
        size: kind === "gift" ? 10 + Math.random() * 6 : kind === "petal" ? 5 + Math.random() * 5 : 1.5 + Math.random() * 2.5,
        vy: 0.45 + Math.random() * 0.75,
        vx: (Math.random() - 0.5) * 0.38,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.025,
        alpha: 0.4 + Math.random() * 0.5
      });
    }
    window.addEventListener("resize", resize);

    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entries) {
        active = entries[0].isIntersecting;
      });
      obs.observe(section);
    }

    function drawGift(x, y, s, rot) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = "#d9b47c";
      ctx.fillStyle = "rgba(143, 20, 38, 0.78)";
      ctx.lineWidth = 1.2;
      ctx.fillRect(-s * 0.5, -s * 0.4, s, s * 0.8);
      ctx.strokeRect(-s * 0.5, -s * 0.4, s, s * 0.8);
      // Gold ribbon cross
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.4);
      ctx.lineTo(0, s * 0.4);
      ctx.moveTo(-s * 0.5, 0);
      ctx.lineTo(s * 0.5, 0);
      ctx.stroke();
      // Ribbon bow loops
      ctx.beginPath();
      ctx.arc(-s * 0.18, -s * 0.52, s * 0.16, 0, Math.PI * 2);
      ctx.arc(s * 0.18, -s * 0.52, s * 0.16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    function tick() {
      if (active) {
        ctx.clearRect(0, 0, width, height);
        for (var i = 0; i < items.length; i++) {
          var p = items[i];
          p.y += p.vy;
          p.x += p.vx + Math.sin(p.y * 0.02) * 0.22;
          p.rot += p.vrot;
          if (p.y > height + 18) {
            p.y = -18;
            p.x = Math.random() * width;
          }
          ctx.globalAlpha = p.alpha;
          if (p.kind === "gift") {
            drawGift(p.x, p.y, p.size, p.rot);
          } else if (p.kind === "petal") {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = i % 2 === 0 ? "#d9b47c" : "#e89aaa";
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            ctx.fillStyle = "#ffecc8";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }
      window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
  }

  /* ========================================================================
     Optional Guest Replies (RSVP)
     ======================================================================== */
  function setupRsvp() {
    var section = document.getElementById("rsvp-section");
    var floatingBtn = document.getElementById("floating-rsvp");
    var form = document.getElementById("rsvp-form");
    if (!section || !form) return;

    var rsvp = cfg.rsvp;
    var hasEndpoint = rsvp && isSafeHttpUrl(rsvp.endpoint);
    var showSection = Boolean(rsvp && rsvp.enabled && (hasEndpoint || rsvp.demoMode));

    if (!showSection) {
      section.hidden = true;
      if (floatingBtn) floatingBtn.hidden = true;
      document.body.classList.remove("has-floating-rsvp");
      return;
    }

    section.hidden = false;
    setText("rsvp-eyebrow", rsvp.eyebrow);
    setText("rsvp-heading", rsvp.sectionTitle);
    setText("rsvp-intro", rsvp.intro);

    if (rsvp.fields) {
      setText("rsvp-name-label", rsvp.fields.nameLabel);
      setText("rsvp-attendance-label", rsvp.fields.attendanceLabel);
      setText("rsvp-yes-label", rsvp.fields.attendingYes);
      setText("rsvp-no-label", rsvp.fields.attendingNo);
      setText("rsvp-guests-label", rsvp.fields.guestsLabel);
      setText("rsvp-notes-label", rsvp.fields.notesLabel);
      var nameInput = document.getElementById("rsvp-name");
      var notesInput = document.getElementById("rsvp-notes");
      if (nameInput && isNonEmpty(rsvp.fields.namePlaceholder)) {
        nameInput.placeholder = rsvp.fields.namePlaceholder;
      }
      if (notesInput && isNonEmpty(rsvp.fields.notesPlaceholder)) {
        notesInput.placeholder = rsvp.fields.notesPlaceholder;
      }
    }

    var demoBanner = document.getElementById("rsvp-demo-banner");
    if (demoBanner) {
      if (!hasEndpoint) {
        demoBanner.textContent =
          (rsvp.messages && rsvp.messages.demoNotice) ||
          "Preview mode only — no server endpoint is configured.";
        demoBanner.hidden = false;
      } else {
        demoBanner.hidden = true;
      }
    }

    if (floatingBtn && hasEndpoint) {
      setText("floating-rsvp-label", rsvp.floatingButtonLabel || "Reply");
      floatingBtn.hidden = false;
      document.body.classList.add("has-floating-rsvp");

      if ("IntersectionObserver" in window) {
        var rsvpObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              floatingBtn.classList.toggle("is-suppressed", entry.isIntersecting);
            });
          },
          { threshold: 0.12 }
        );
        rsvpObserver.observe(section);
      }
    } else if (floatingBtn) {
      floatingBtn.hidden = true;
      document.body.classList.remove("has-floating-rsvp");
    }

    var submitBtn = document.getElementById("rsvp-submit-btn");
    var retryBtn = document.getElementById("rsvp-retry-btn");
    var feedbackBox = document.getElementById("rsvp-feedback");
    var feedbackText = document.getElementById("rsvp-feedback-text");
    var nameError = document.getElementById("rsvp-name-error");
    var attendanceError = document.getElementById("rsvp-attendance-error");

    setText("rsvp-submit-btn", rsvp.submitLabel || "Send reply");
    setText("rsvp-retry-btn", rsvp.retryLabel || "Try again");

    function clearErrors() {
      if (nameError) { nameError.textContent = ""; nameError.hidden = true; }
      if (attendanceError) { attendanceError.textContent = ""; attendanceError.hidden = true; }
    }

    function validateAndBuildPayload() {
      clearErrors();
      var nameEl = document.getElementById("rsvp-name");
      var guestsEl = document.getElementById("rsvp-guests");
      var notesEl = document.getElementById("rsvp-notes");
      var selectedAttendance = form.querySelector('input[name="attendance"]:checked');

      var valid = true;
      var trimmedName = nameEl ? nameEl.value.trim() : "";

      if (!trimmedName) {
        valid = false;
        if (nameError) {
          nameError.textContent =
            (rsvp.messages && rsvp.messages.nameRequired) || "Please enter your name.";
          nameError.hidden = false;
        }
        if (nameEl) nameEl.focus();
      }

      if (!selectedAttendance) {
        if (valid && form.querySelector('input[name="attendance"]')) {
          form.querySelector('input[name="attendance"]').focus();
        }
        valid = false;
        if (attendanceError) {
          attendanceError.textContent =
            (rsvp.messages && rsvp.messages.attendanceRequired) ||
            "Please select whether you will attend.";
          attendanceError.hidden = false;
        }
      }

      if (!valid) return null;

      return {
        name: trimmedName,
        attendance: selectedAttendance.value,
        guests: guestsEl ? Math.max(1, Number(guestsEl.value) || 1) : 1,
        notes: notesEl ? notesEl.value.trim() : ""
      };
    }

    async function sendRsvp() {
      var payload = validateAndBuildPayload();
      if (!payload) return;

      if (!hasEndpoint) {
        if (feedbackBox && feedbackText) {
          feedbackBox.className = "rsvp-feedback";
          feedbackText.textContent =
            (rsvp.messages && rsvp.messages.demoNotice) ||
            "Preview mode only — no server endpoint is configured.";
          feedbackBox.hidden = false;
          if (retryBtn) retryBtn.hidden = true;
        }
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = rsvp.sendingLabel || "Sending...";
      }
      if (feedbackBox) feedbackBox.hidden = true;
      if (retryBtn) retryBtn.hidden = true;

      try {
        var res = await fetch(rsvp.endpoint.trim(), {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error("Status " + res.status);

        if (feedbackBox && feedbackText) {
          feedbackBox.className = "rsvp-feedback";
          feedbackText.textContent =
            (rsvp.messages && rsvp.messages.success) || "Thank you. Your reply has been received.";
          feedbackBox.hidden = false;
        }
      } catch (_) {
        if (feedbackBox && feedbackText) {
          feedbackBox.className = "rsvp-feedback is-error";
          feedbackText.textContent =
            (rsvp.messages && rsvp.messages.networkError) ||
            "We could not send your reply right now. Please try again.";
          feedbackBox.hidden = false;
          if (retryBtn) retryBtn.hidden = false;
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = rsvp.submitLabel || "Send reply";
        }
      }
    }

    form.addEventListener("submit", function (e) { e.preventDefault(); sendRsvp(); });
    if (retryBtn) retryBtn.addEventListener("click", function () { sendRsvp(); });
  }

  /* ========================================================================
     Music Controller
     ======================================================================== */
  function setupMusic() {
    var toggle = document.getElementById("music-toggle");
    var toggleText = document.getElementById("music-toggle-text");
    var audio = document.getElementById("bg-music");
    var src = cfg.media && cfg.media.musicSrc;

    if (!toggle || !audio || !isNonEmpty(src)) {
      if (toggle) toggle.hidden = true;
      return { startIfReady: function () {} };
    }

    audio.src = src.trim();
    toggle.hidden = false;
    var audioBroken = false;

    function syncButton(isPlaying) {
      toggle.setAttribute("aria-pressed", String(isPlaying));
      var playLabel = (cfg.ui && cfg.ui.musicPlayLabel) || "Play background music";
      var muteLabel = (cfg.ui && cfg.ui.musicMuteLabel) || "Mute background music";
      var unmuteLabel = (cfg.ui && cfg.ui.musicUnmuteLabel) || "Unmute background music";

      if (isPlaying && !audio.muted) {
        toggle.setAttribute("aria-label", muteLabel);
        if (toggleText) toggleText.textContent = "Sound on";
      } else {
        toggle.setAttribute("aria-label", audio.paused ? playLabel : unmuteLabel);
        if (toggleText) toggleText.textContent = "Sound off";
      }
    }

    audio.addEventListener("error", function () {
      audioBroken = true;
      toggle.hidden = true;
    });

    syncButton(false);

    async function startIfReady() {
      if (audioBroken) return;
      try {
        audio.muted = false;
        await audio.play();
        syncButton(true);
      } catch (_) {
        syncButton(false);
      }
    }

    toggle.addEventListener("click", async function () {
      if (audioBroken) return;
      if (audio.paused) {
        await startIfReady();
      } else {
        audio.muted = !audio.muted;
        syncButton(!audio.muted);
      }
    });

    return { startIfReady: startIfReady };
  }

  /* ========================================================================
     Shimmering Ruby & Gold Glitter Particle Engine & Opening Gate
     ======================================================================== */
  function createGlitterEngine(canvas) {
    if (!canvas || !canvas.getContext || reducedMotionQuery.matches) {
      return { scatterAndStop: function (done) { done(); }, destroy: function () {} };
    }

    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var particles = [];
    var scattering = false;
    var rafId = null;

    var palette = [
      "#fff7e6", "#f0cf92", "#ff6682", "#d9b47c", "#ffffff"
    ];

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initParticles() {
      // Tasteful, refined micro-glitter density so mobile cover stays elegant and uncluttered
      var count = Math.min(460, Math.max(220, Math.floor((width * height) / 1450)));
      particles = [];
      for (var i = 0; i < count; i++) {
        var isStar = i % 26 === 0;
        var yNorm = Math.random();
        // Keep center text band slightly calmer so typography breathes cleanly
        var inCenterBand = yNorm > 0.36 && yNorm < 0.62;
        particles.push({
          x: Math.random() * width,
          y: yNorm * height,
          r: isStar ? 1.4 + Math.random() * 0.9 : 0.55 + Math.random() * 1.05,
          vx: (Math.random() - 0.5) * 0.14,
          vy: (Math.random() - 0.5) * 0.14,
          alpha: inCenterBand ? 0.28 + Math.random() * 0.25 : 0.48 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          speed: 0.045 + Math.random() * 0.075,
          star: isStar,
          color: palette[i % palette.length]
        });
      }
    }

    resize();
    initParticles();
    window.addEventListener("resize", resize);

    function disturb(clientX, clientY) {
      if (scattering) return;
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var dx = p.x - clientX;
        var dy = p.y - clientY;
        var distSq = dx * dx + dy * dy;
        if (distSq < 11000 && distSq > 1) {
          var dist = Math.sqrt(distSq);
          var force = (1 - dist / 105) * 2.6;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      }
    }

    function onPointerMove(e) {
      disturb(e.clientX, e.clientY);
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    function frame() {
      ctx.clearRect(0, 0, width, height);
      var alive = false;
      var cx = width * 0.5;
      var cy = height * 0.5;

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.phase += p.speed;

        if (scattering) {
          var dx = p.x - cx;
          var dy = p.y - cy;
          var angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.4;
          p.vx += Math.cos(angle) * 0.72;
          p.vy += Math.sin(angle) * 0.72 - 0.35;
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= 0.022;
        } else {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.96;
          p.vy *= 0.96;
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        }

        if (p.alpha > 0.02) {
          alive = true;
          var twinkle = 0.5 + 0.5 * Math.sin(p.phase);
          ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * (0.28 + 0.72 * twinkle)));
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          if (p.star && twinkle > 0.58) {
            ctx.fillRect(p.x - p.r * 2.1, p.y - 0.45, p.r * 4.2, 0.9);
            ctx.fillRect(p.x - 0.45, p.y - p.r * 2.1, 0.9, p.r * 4.2);
          }
        }
      }

      ctx.globalAlpha = 1;
      if (!scattering || alive) {
        rafId = window.requestAnimationFrame(frame);
      }
    }

    rafId = window.requestAnimationFrame(frame);

    return {
      scatterAndStop: function (done) {
        if (scattering) return;
        scattering = true;
        window.setTimeout(function () {
          if (rafId) window.cancelAnimationFrame(rafId);
          window.removeEventListener("resize", resize);
          window.removeEventListener("pointermove", onPointerMove);
          done();
        }, 620);
      },
      destroy: function () {
        if (rafId) window.cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onPointerMove);
      }
    };
  }

  function startStageSparkles() {
    var canvas = document.getElementById("stage-sparkle-canvas");
    if (!canvas || !canvas.getContext || reducedMotionQuery.matches) return;

    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var specks = [];
    var heroEl = document.getElementById("hero");
    var active = true;

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    for (var i = 0; i < 64; i++) {
      specks.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.7 + Math.random() * 1.4,
        vy: 0.16 + Math.random() * 0.34,
        vx: (Math.random() - 0.5) * 0.14,
        phase: Math.random() * Math.PI * 2
      });
    }
    window.addEventListener("resize", resize);

    if ("IntersectionObserver" in window && heroEl) {
      var obs = new IntersectionObserver(function (entries) {
        active = entries[0].isIntersecting;
      });
      obs.observe(heroEl);
    }

    function draw() {
      if (active) {
        ctx.clearRect(0, 0, width, height);
        for (var i = 0; i < specks.length; i++) {
          var s = specks[i];
          s.y += s.vy;
          s.x += s.vx;
          s.phase += 0.035;
          if (s.y > height) { s.y = -4; s.x = Math.random() * width; }
          ctx.globalAlpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(s.phase));
          ctx.fillStyle = i % 3 === 0 ? "#f7eee6" : "#d9b47c";
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      window.requestAnimationFrame(draw);
    }
    window.requestAnimationFrame(draw);
  }

  function startDateSparkles() {
    var canvas = document.getElementById("date-sparkle-canvas");
    var dateSection = document.getElementById("date-section");
    if (!canvas || !canvas.getContext || !dateSection || reducedMotionQuery.matches) return;

    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var motes = [];
    var active = false;

    function resize() {
      var rect = dateSection.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    for (var i = 0; i < 48; i++) {
      motes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.7 + Math.random() * 1.4,
        vy: -0.15 - Math.random() * 0.25,
        vx: (Math.random() - 0.5) * 0.16,
        phase: Math.random() * Math.PI * 2
      });
    }
    window.addEventListener("resize", resize);

    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entries) {
        active = entries[0].isIntersecting;
      });
      obs.observe(dateSection);
    }

    function tick() {
      if (active) {
        ctx.clearRect(0, 0, width, height);
        for (var i = 0; i < motes.length; i++) {
          var m = motes[i];
          m.y += m.vy;
          m.x += m.vx;
          m.phase += 0.03;
          if (m.y < -4) { m.y = height + 4; m.x = Math.random() * width; }
          ctx.globalAlpha = 0.2 + 0.48 * (0.5 + 0.5 * Math.sin(m.phase));
          ctx.fillStyle = i % 3 === 0 ? "#fff4dc" : "#d9b47c";
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  function setupOpeningGate(musicController, onRevealed) {
    var root = document.documentElement;
    var gate = document.getElementById("opening-gate");
    var posterEl = document.getElementById("opening-poster");
    var videoEl = document.getElementById("opening-video");
    var openBtn = document.getElementById("open-invitation-btn");
    var skipBtn = document.getElementById("skip-opening-btn");
    var mainEl = document.getElementById("invitation-main");
    var glitterCanvas = document.getElementById("glitter-canvas");

    if (!gate || !openBtn) {
      root.classList.add("hero-revealed");
      if (onRevealed) onRevealed();
      return;
    }

    if (reducedMotionQuery.matches) {
      root.classList.remove("gate-active");
      root.classList.add("hero-revealed");
      gate.hidden = true;
      if (onRevealed) onRevealed();
      return;
    }

    root.classList.add("gate-active");
    var glitter = createGlitterEngine(glitterCanvas);
    var revealed = false;

    function finishReveal() {
      if (revealed) return;
      revealed = true;

      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      root.style.setProperty("--curtain-scroll", "0");

      gate.classList.remove("is-playing-video");
      if (videoEl && !videoEl.paused) {
        try { videoEl.pause(); } catch (_) {}
      }
      root.classList.remove("gate-active");
      root.classList.add("gate-closing");
      root.classList.add("hero-revealed");

      if (onRevealed) onRevealed();

      window.setTimeout(function () {
        root.classList.remove("gate-closing");
        gate.hidden = true;
        glitter.destroy();
      }, 760);

      if (mainEl) {
        mainEl.focus({ preventScroll: true });
      }
    }

    var posterSrc = cfg.media && cfg.media.posterImage;
    if (posterEl && isNonEmpty(posterSrc)) {
      posterEl.src = posterSrc.trim();
      posterEl.alt = (cfg.media && cfg.media.posterAlt) || "";
      posterEl.hidden = false;
      posterEl.addEventListener("error", function () { posterEl.hidden = true; });
    }

    var videoSrc = cfg.media && cfg.media.openingVideo;
    var videoAvailable = Boolean(videoEl && isNonEmpty(videoSrc));

    if (videoAvailable) {
      videoEl.src = videoSrc.trim();
      videoEl.playsInline = true;
      videoEl.muted = true;
      videoEl.removeAttribute("controls");
      if (skipBtn) skipBtn.hidden = false;

      videoEl.addEventListener("error", function () {
        videoAvailable = false;
        videoEl.hidden = true;
        gate.classList.remove("is-playing-video");
      });
      videoEl.addEventListener("ended", finishReveal);
    }

    if (skipBtn) {
      skipBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        musicController.startIfReady();
        finishReveal();
      });
    }

    async function handleOpen(e) {
      if (e && e.target === skipBtn) return;
      musicController.startIfReady();

      if (videoAvailable) {
        videoEl.hidden = false;
        gate.classList.add("is-playing-video");
        if (skipBtn) skipBtn.hidden = false;
        try {
          await videoEl.play();
          return;
        } catch (_) {
          finishReveal();
          return;
        }
      }

      gate.classList.add("is-scattering");
      glitter.scatterAndStop(finishReveal);
    }

    openBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      handleOpen(e);
    });
    gate.addEventListener("click", handleOpen);
  }

  /* ========================================================================
     Scroll Navigation Dots, Progress Bar & One-Time Reveals
     ======================================================================== */
  function setupSectionNav() {
    var nav = document.getElementById("section-nav-dots");
    if (!nav) return;
    nav.hidden = false;

    var dots = Array.prototype.slice.call(nav.querySelectorAll(".nav-dot"));
    var targets = dots
      .map(function (dot) {
        var id = dot.getAttribute("href").slice(1);
        return { dot: dot, el: document.getElementById(id) };
      })
      .filter(function (pair) {
        return pair.el && !pair.el.hidden;
      });

    dots.forEach(function (dot) {
      var id = dot.getAttribute("href").slice(1);
      var target = document.getElementById(id);
      if (!target || target.hidden) dot.hidden = true;
    });

    if ("IntersectionObserver" in window && targets.length) {
      var navObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            targets.forEach(function (pair) {
              pair.dot.classList.toggle("is-active", pair.el === entry.target);
            });
          });
        },
        { threshold: 0.35 }
      );
      targets.forEach(function (pair) { navObserver.observe(pair.el); });
    }
  }

  function setupScrollEffects() {
    var root = document.documentElement;
    var heroEl = document.getElementById("hero");
    var letterEl = document.getElementById("letter");
    var progressBar = document.getElementById("scroll-progress");
    var ticking = false;

    function update() {
      ticking = false;
      var vh = window.innerHeight || 800;

      if (progressBar) {
        var maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
        var ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      }

      if (reducedMotionQuery.matches) return;

      if (heroEl) {
        var heroRect = heroEl.getBoundingClientRect();
        var progress = Math.max(0, Math.min(1, -heroRect.top / Math.max(1, vh * 0.75)));
        root.style.setProperty("--curtain-scroll", progress.toFixed(3));
      }

      if (letterEl) {
        var lRect = letterEl.getBoundingClientRect();
        var centerOffset = (lRect.top + lRect.height * 0.5 - vh * 0.5) / vh;
        var shift = Math.max(-28, Math.min(28, centerOffset * -26));
        root.style.setProperty("--silk-parallax", shift.toFixed(1) + "px");
      }
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  function setupRevealObserver() {
    var targets = document.querySelectorAll("[data-reveal]");
    if (!targets.length) return;

    if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        if (document.documentElement.classList.contains("gate-active")) return;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
    );

    targets.forEach(function (el) { observer.observe(el); });
  }

  /* ========================================================================
     Boot
     ======================================================================== */
  applyThemeAndLocale();
  var couple = getOrderedCouple();
  var eventDisplay = formatEventDisplay();

  hydrateCoreText(couple, eventDisplay);
  renderCalendar(eventDisplay.parts);
  startCountdown(eventDisplay);
  setupCalendarDownload(couple, eventDisplay);

  renderSchedule();
  renderVenue();
  renderWishes();
  setupRsvp();

  var musicController = setupMusic();
  setupOpeningGate(musicController, function () {
    setupCinematicDateReveal(eventDisplay);
    setupTimelineScrollReveal();
    setupVenueScrollReveal();
    setupRevealObserver();
    setupSectionNav();
  });

  startStageSparkles();
  startDateSparkles();
  startTimelineSparklerFx();
  startWishesGiftShower();
  setupScrollEffects();
})();
