// Name check before an ornament is hung. Names are public and may appear in the videos.
(function () {
  // matched anywhere in the name
  const BAD = ["fuck", "shit", "bitch", "cunt", "pussy", "nigg", "porn", "nazi", "hitler",
    "whore", "slut", "suicide", "retard", "penis", "vagina", "onlyfans",
    "씨발", "시발", "병신", "좆", "개새", "섹스", "느금"];
  // short ones only as a whole word, so Essex / Hancock / cucumber stay fine
  const BAD_WORD = ["sex", "dick", "cock", "fag", "rape", "kill", "boob", "anal", "cum", "xxx", "ass", "tits"];
  // leetspeak → letters, then letters only
  const norm = (s) => s.toLowerCase().replace(/[0@]/g, "o").replace(/[1!|]/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/[5$]/g, "s").replace(/7/g, "t")
    .replace(/[^a-z가-힣]/g, "");

  // returns "" when fine, else a short reason shown to the visitor
  window.RP_CHECK_NAME = function (raw) {
    const s = raw.trim();
    if (!s) return "Type a name first.";
    if ([...s].length > window.RP_CONFIG.NAME_MAX) return "12 letters at most.";
    if (/https?:|www\.|\.com|\.net|\.ly|@/i.test(s)) return "No links or @handles, please.";
    if (/\d{5,}/.test(s)) return "No phone numbers, please.";
    const n = norm(s);
    const words = s.toLowerCase().split(/[^a-z0-9@$!|]+/).map(norm);
    if (BAD.some((b) => n.includes(b)) || words.some((w) => BAD_WORD.includes(w))) return "Let's keep it friendly. Try another name.";
    return "";
  };
})();
