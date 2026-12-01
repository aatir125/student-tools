/* Student Tools — shared logic (GPA, final grade, GPA<->%, citations).
   Pure functions only. UMD export so Node can require() this file for tests. */

(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.StudentTools = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {

  /* ---------- GPA ---------- */

  // Standard 4.0 letter-grade scale (letter -> grade points).
  var GRADE_POINTS = {
    'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D+': 1.3, 'D': 1.0, 'D-': 0.7, 'F': 0.0
  };

  function gradePoints(letter) {
    if (!letter) return null;
    var key = String(letter).trim().toUpperCase();
    return Object.prototype.hasOwnProperty.call(GRADE_POINTS, key) ? GRADE_POINTS[key] : null;
  }

  // Weighted bump: honors +0.5, AP/IB +1.0. Regular courses get no bump.
  function weightedPoints(basePoints, level) {
    if (basePoints === null || basePoints === undefined) return null;
    if (level === 'honors') return basePoints + 0.5;
    if (level === 'ap') return basePoints + 1.0;
    return basePoints;
  }

  // courses: [{ points, credits, level }] where level is 'regular' | 'honors' | 'ap'.
  // weighted: false = plain 4.0 scale, true = apply the honors/AP bumps.
  // Returns { gpa, totalPoints, totalCredits } or null when no valid credits.
  function calculateGPA(courses, weighted) {
    var totalPoints = 0, totalCredits = 0;
    courses.forEach(function (c) {
      var credits = Number(c.credits);
      if (!isFinite(credits) || credits <= 0) return;
      var pts = weighted ? weightedPoints(c.points, c.level) : c.points;
      if (pts === null || pts === undefined || !isFinite(pts)) return;
      totalPoints += pts * credits;
      totalCredits += credits;
    });
    if (totalCredits === 0) return null;
    return { gpa: totalPoints / totalCredits, totalPoints: totalPoints, totalCredits: totalCredits };
  }

  // Cumulative GPA: combine current GPA/credits with a new term's GPA/credits.
  function cumulativeGPA(currentGPA, currentCredits, newGPA, newCredits) {
    var cg = Number(currentGPA), cc = Number(currentCredits);
    var ng = Number(newGPA), nc = Number(newCredits);
    var totalCredits = cc + nc;
    if (!isFinite(cg) || !isFinite(cc) || !isFinite(ng) || !isFinite(nc)) return null;
    if (cc < 0 || nc < 0 || totalCredits === 0) return null;
    return (cg * cc + ng * nc) / totalCredits;
  }

  /* ---------- Final grade ---------- */

  // needed = (target - (1 - finalWeight) * current) / finalWeight
  // All grades as percentages (0-100); finalWeight as a fraction (0-1) or percent (0-100).
  // Returns { needed, possible, alreadyAchieved } or null for invalid input.
  function finalGradeNeeded(target, current, finalWeight) {
    var t = Number(target), c = Number(current), w = Number(finalWeight);
    if (!isFinite(t) || !isFinite(c) || !isFinite(w)) return null;
    if (w > 1) w = w / 100;              // allow "30" to mean 30%
    if (w <= 0 || w > 1) return null;
    var needed = (t - (1 - w) * c) / w;
    return {
      needed: needed,
      possible: needed <= 100,
      alreadyAchieved: needed <= 0
    };
  }

  /* ---------- GPA <-> percentage ---------- */

  // Simple linear method, stated on the page: % = GPA / 4.0 x 100.
  function gpaToPercent(gpa) {
    var g = Number(gpa);
    if (!isFinite(g) || g < 0 || g > 4) return null;
    return g / 4.0 * 100;
  }

  function percentToGpa(percent) {
    var p = Number(percent);
    if (!isFinite(p) || p < 0 || p > 100) return null;
    return p / 100 * 4.0;
  }

  // Common US letter-grade band for a percentage (stated on the page; schools vary).
  function letterFromPercent(percent) {
    var p = Number(percent);
    if (!isFinite(p)) return null;
    if (p >= 93) return 'A';
    if (p >= 90) return 'A-';
    if (p >= 87) return 'B+';
    if (p >= 83) return 'B';
    if (p >= 80) return 'B-';
    if (p >= 77) return 'C+';
    if (p >= 73) return 'C';
    if (p >= 70) return 'C-';
    if (p >= 67) return 'D+';
    if (p >= 63) return 'D';
    if (p >= 60) return 'D-';
    return 'F';
  }

  /* ---------- Citation helpers ---------- */

  // Accepts "Smith, John A." or "John A. Smith" -> { first: "John A.", last: "Smith" }
  function parseName(name) {
    if (!name) return null;
    var s = String(name).trim();
    if (!s) return null;
    if (s.indexOf(',') !== -1) {
      var parts = s.split(',');
      var last = parts[0].trim();
      var first = parts.slice(1).join(',').trim().replace(/\.$/, '');
      return { first: first, last: last };
    }
    var words = s.split(/\s+/);
    if (words.length === 1) return { first: '', last: words[0] };
    return { first: words.slice(0, -1).join(' '), last: words[words.length - 1] };
  }

  function initials(first) {
    if (!first) return '';
    return first.split(/\s+/).map(function (w) {
      return w.charAt(0).toUpperCase() + '.';
    }).join(' ');
  }

  function stripProtocol(url) {
    return String(url || '').replace(/^https?:\/\//i, '').replace(/\/$/, '');
  }

  // "2024-03-05" -> { apa: "2024, March 5", mla: "5 Mar. 2024", long: "March 5, 2024" }
  function formatDateParts(iso) {
    if (!iso) return null;
    var m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    var monthsLong = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    var monthsShort = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'June',
      'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
    var y = m[1], mo = parseInt(m[2], 10), d = parseInt(m[3], 10);
    return {
      apa: y + ', ' + monthsLong[mo - 1] + ' ' + d,
      mla: d + ' ' + monthsShort[mo - 1] + ' ' + y,
      long: monthsLong[mo - 1] + ' ' + d + ', ' + y
    };
  }

  function joinAuthors(names, style) {
    // names: array of parsed {first,last}. style: 'apa' | 'and' (MLA/Chicago/Harvard use "and")
    var formatted = names.filter(Boolean);
    if (formatted.length === 0) return '';
    if (style === 'apa') {
      return formatted.map(function (n) {
        return n.last + ', ' + initials(n.first);
      }).join(', & ');
    }
    // MLA / Chicago / Harvard first author is "Last, First"; later authors "First Last"
    return formatted.map(function (n, i) {
      if (i === 0) return n.last + (n.first ? ', ' + n.first : '');
      return (n.first ? n.first + ' ' : '') + n.last;
    }).join(' and ');
  }

  function apaAuthors(author1, author2) {
    return joinAuthors([parseName(author1), parseName(author2)], 'apa');
  }
  function andAuthors(author1, author2) {
    return joinAuthors([parseName(author1), parseName(author2)], 'and');
  }
  function harvardAuthors(author1, author2) {
    var names = [parseName(author1), parseName(author2)].filter(Boolean);
    return names.map(function (n) {
      return n.last + ', ' + initials(n.first);
    }).join(' and ');
  }

  function sentenceCase(title) {
    // APA titles use sentence case: only the first word (and proper nouns) capitalised.
    // We lowercase everything after the first word, except words after a colon.
    if (!title) return '';
    var s = String(title).trim();
    var words = s.split(/\s+/);
    return words.map(function (w, i) {
      if (i === 0) return w.charAt(0).toUpperCase() + w.slice(1);
      return w;
    }).join(' ');
  }

  function titleCase(title) {
    if (!title) return '';
    var small = { 'a': 1, 'an': 1, 'the': 1, 'and': 1, 'but': 1, 'or': 1, 'for': 1,
      'nor': 1, 'on': 1, 'at': 1, 'to': 1, 'by': 1, 'in': 1, 'of': 1, 'with': 1, 'from': 1 };
    return String(title).trim().split(/\s+/).map(function (w, i) {
      var lw = w.toLowerCase();
      if (i > 0 && small[lw]) return lw;
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');
  }

  function clean(s) { return String(s || '').trim(); }

  /* ---------- APA 7th edition ---------- */

  function formatAPABook(f) {
    var a = apaAuthors(f.author, f.author2);
    var year = clean(f.year) || 'n.d.';
    var title = sentenceCase(f.title);
    var out = '';
    if (a) out += a + ' ';
    out += '(' + year + '). ';
    if (title) out += '<i>' + title + '</i>. ';
    if (clean(f.publisher)) out += clean(f.publisher) + '.';
    return out.trim();
  }

  function formatAPAWebsite(f) {
    var a = apaAuthors(f.author, f.author2);
    var date = formatDateParts(f.date);
    var dateStr = date ? date.apa : (clean(f.year) || 'n.d.');
    var title = sentenceCase(f.title);
    var out = '';
    if (a) out += a + ' ';
    out += '(' + dateStr + '). ';
    if (title) out += '<i>' + title + '</i>. ';
    if (clean(f.site)) out += clean(f.site) + '. ';
    if (clean(f.url)) out += clean(f.url);
    return out.trim();
  }

  function formatAPAJournal(f) {
    var a = apaAuthors(f.author, f.author2);
    var year = clean(f.year) || 'n.d.';
    var title = sentenceCase(f.title);
    var out = '';
    if (a) out += a + ' ';
    out += '(' + year + '). ';
    if (title) out += title + '. ';
    if (clean(f.journal)) out += '<i>' + clean(f.journal) + '</i>';
    if (clean(f.volume)) out += ', <i>' + clean(f.volume) + '</i>';
    if (clean(f.issue)) out += '(' + clean(f.issue) + ')';
    if (clean(f.pages)) out += ', ' + clean(f.pages);
    out += '. ';
    if (clean(f.doi)) out += clean(f.doi);
    else if (clean(f.url)) out += clean(f.url);
    return out.trim();
  }

  /* ---------- MLA 9th edition ---------- */

  function formatMLABook(f) {
    var a = andAuthors(f.author, f.author2);
    var out = '';
    if (a) out += a + '. ';
    if (clean(f.title)) out += '<i>' + titleCase(f.title) + '</i>. ';
    if (clean(f.publisher)) out += clean(f.publisher) + ', ';
    if (clean(f.year)) out += clean(f.year);
    return out.trim().replace(/,\s*$/, '') + '.';
  }

  function formatMLAWebsite(f) {
    var a = andAuthors(f.author, f.author2);
    var date = formatDateParts(f.date);
    var out = '';
    if (a) out += a + '. ';
    if (clean(f.title)) out += '&ldquo;' + titleCase(f.title) + '.&rdquo; ';
    if (clean(f.site)) out += '<i>' + clean(f.site) + '</i>, ';
    if (date) out += date.mla + ', ';
    else if (clean(f.year)) out += clean(f.year) + ', ';
    if (clean(f.url)) out += stripProtocol(f.url);
    return out.trim().replace(/,\s*$/, '') + '.';
  }

  function formatMLAJournal(f) {
    var a = andAuthors(f.author, f.author2);
    var out = '';
    if (a) out += a + '. ';
    if (clean(f.title)) out += '&ldquo;' + titleCase(f.title) + '.&rdquo; ';
    if (clean(f.journal)) out += '<i>' + clean(f.journal) + '</i>, ';
    if (clean(f.volume)) out += 'vol. ' + clean(f.volume) + ', ';
    if (clean(f.issue)) out += 'no. ' + clean(f.issue) + ', ';
    if (clean(f.year)) out += clean(f.year) + ', ';
    if (clean(f.pages)) out += 'pp. ' + clean(f.pages) + '. ';
    if (clean(f.doi)) out += clean(f.doi);
    else if (clean(f.url)) out += stripProtocol(f.url);
    return out.trim().replace(/,\s*$/, '') + '.';
  }

  /* ---------- Chicago 17th edition (notes-bibliography) ---------- */

  function formatChicagoBook(f) {
    var a = andAuthors(f.author, f.author2);
    var out = '';
    if (a) out += a + '. ';
    if (clean(f.title)) out += '<i>' + titleCase(f.title) + '</i>. ';
    if (clean(f.place)) out += clean(f.place) + ': ';
    if (clean(f.publisher)) out += clean(f.publisher) + ', ';
    if (clean(f.year)) out += clean(f.year);
    return out.trim().replace(/,\s*$/, '') + '.';
  }

  function formatChicagoWebsite(f) {
    var a = andAuthors(f.author, f.author2);
    var date = formatDateParts(f.date);
    var out = '';
    if (a) out += a + '. ';
    if (clean(f.title)) out += '&ldquo;' + titleCase(f.title) + '.&rdquo; ';
    if (clean(f.site)) out += clean(f.site) + ', ';
    if (date) out += date.long + '. ';
    else if (clean(f.year)) out += clean(f.year) + '. ';
    if (clean(f.url)) out += clean(f.url) + '.';
    return out.trim();
  }

  function formatChicagoJournal(f) {
    var a = andAuthors(f.author, f.author2);
    var out = '';
    if (a) out += a + '. ';
    if (clean(f.title)) out += '&ldquo;' + titleCase(f.title) + '.&rdquo; ';
    if (clean(f.journal)) out += '<i>' + clean(f.journal) + '</i> ';
    if (clean(f.volume)) out += clean(f.volume);
    if (clean(f.issue)) out += ', no. ' + clean(f.issue);
    if (clean(f.year)) out += ' (' + clean(f.year) + ')';
    if (clean(f.pages)) out += ': ' + clean(f.pages);
    out += '. ';
    if (clean(f.doi)) out += clean(f.doi) + '.';
    else if (clean(f.url)) out += clean(f.url) + '.';
    return out.trim();
  }

  /* ---------- Harvard (Cite Them Right style) ---------- */

  function formatHarvardBook(f) {
    var a = harvardAuthors(f.author, f.author2);
    var year = clean(f.year) || 'n.d.';
    var out = '';
    if (a) out += a + ' ';
    out += '(' + year + ') ';
    if (clean(f.title)) out += '<i>' + titleCase(f.title) + '</i>. ';
    if (clean(f.place)) out += clean(f.place) + ': ';
    if (clean(f.publisher)) out += clean(f.publisher) + '.';
    return out.trim();
  }

  function formatHarvardWebsite(f) {
    var a = harvardAuthors(f.author, f.author2);
    var year = clean(f.year) || (formatDateParts(f.date) ? formatDateParts(f.date).apa.split(',')[0] : 'n.d.');
    var accessed = formatDateParts(f.accessed);
    var out = '';
    if (a) out += a + ' ';
    out += '(' + year + ') ';
    if (clean(f.title)) out += '&lsquo;' + titleCase(f.title) + '&rsquo;, ';
    if (clean(f.site)) out += '<i>' + clean(f.site) + '</i>. ';
    if (clean(f.url)) out += 'Available at: ' + clean(f.url) + ' ';
    if (accessed) out += '(Accessed: ' + accessed.long + ').';
    return out.trim();
  }

  function formatHarvardJournal(f) {
    var a = harvardAuthors(f.author, f.author2);
    var year = clean(f.year) || 'n.d.';
    var out = '';
    if (a) out += a + ' ';
    out += '(' + year + ') ';
    if (clean(f.title)) out += '&lsquo;' + titleCase(f.title) + '&rsquo;, ';
    if (clean(f.journal)) out += '<i>' + clean(f.journal) + '</i>, ';
    if (clean(f.volume)) out += clean(f.volume);
    if (clean(f.issue)) out += '(' + clean(f.issue) + ')';
    if (clean(f.pages)) out += ', pp. ' + clean(f.pages);
    out += '.';
    return out.trim();
  }

  /* ---------- Formatting helpers for pages ---------- */

  function round2(n) { return Math.round(n * 100) / 100; }

  return {
    GRADE_POINTS: GRADE_POINTS,
    gradePoints: gradePoints,
    weightedPoints: weightedPoints,
    calculateGPA: calculateGPA,
    cumulativeGPA: cumulativeGPA,
    finalGradeNeeded: finalGradeNeeded,
    gpaToPercent: gpaToPercent,
    percentToGpa: percentToGpa,
    letterFromPercent: letterFromPercent,
    parseName: parseName,
    formatDateParts: formatDateParts,
    formatAPABook: formatAPABook,
    formatAPAWebsite: formatAPAWebsite,
    formatAPAJournal: formatAPAJournal,
    formatMLABook: formatMLABook,
    formatMLAWebsite: formatMLAWebsite,
    formatMLAJournal: formatMLAJournal,
    formatChicagoBook: formatChicagoBook,
    formatChicagoWebsite: formatChicagoWebsite,
    formatChicagoJournal: formatChicagoJournal,
    formatHarvardBook: formatHarvardBook,
    formatHarvardWebsite: formatHarvardWebsite,
    formatHarvardJournal: formatHarvardJournal,
    round2: round2
  };
});
