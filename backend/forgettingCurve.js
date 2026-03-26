// ============================================================
//  MNEMO — backend/forgettingCurve.js
//  Ebbinghaus Forgetting Curve:  R(t) = 100 · e^(-t / S)
//  R = retention %, t = hours since review, S = stability
// ============================================================

const ForgettingCurve = {

  // calculate() — Core Ebbinghaus formula
  // Returns retention percentage (0–100) given elapsed time and stability
  calculate(hoursSinceReview, stability) {
    if (stability <= 0) return 0;
    const retention = 100 * Math.exp(-hoursSinceReview / stability);
    return Math.max(0, Math.min(100, Math.round(retention * 10) / 10));
  },

  // getHoursSince() — Convert a timestamp to hours elapsed
  getHoursSince(timestamp) {
    return (Date.now() - timestamp) / (1000 * 60 * 60);
  },

  // calculatePriority() — Urgency score for a topic
  // Higher score = needs review sooner
  // Factors: forgetting amount + time elapsed + exam proximity bonus
  calculatePriority(retention, hoursSinceReview, examDate) {
    let examBonus = 0;
    if (examDate) {
      const hoursToExam = (new Date(examDate) - Date.now()) / (1000 * 60 * 60);
      if (hoursToExam > 0) {
        if      (hoursToExam < 24)  examBonus = 50; // Exam within 1 day
        else if (hoursToExam < 72)  examBonus = 30; // Exam within 3 days
        else if (hoursToExam < 168) examBonus = 15; // Exam within 1 week
      }
    }
    return (100 - retention) * 0.5 + hoursSinceReview * 10 + examBonus;
  },

  // getRetentionColor() — Traffic-light color for retention level
  getRetentionColor(retention) {
    if (retention >= 80) return '#00ff88'; // Strong — green
    if (retention >= 60) return '#88ff00'; // Good   — yellow-green
    if (retention >= 40) return '#ffff00'; // Fading — yellow
    if (retention >= 20) return '#ff8800'; // Weak   — orange
    return '#ff0044';                       // Critical — red
  },

  // getRetentionLabel() — Human-readable status string
  getRetentionLabel(retention) {
    if (retention >= 80) return '🟢 STRONG';
    if (retention >= 60) return '🟡 GOOD';
    if (retention >= 40) return '🟠 FADING';
    if (retention >= 20) return '🔴 WEAK';
    return '💀 CRITICAL';
  },

  // generateDecayCurve() — Array of {hour, retention} points for charting
  // Uses DSArray from dataStructures.js
  generateDecayCurve(stability, totalHours = 72) {
    const curve = new window.DS.DSArray();
    const step  = totalHours / 24; // 24 data points
    for (let h = 0; h <= totalHours; h += step) {
      curve.add({
        hour:      Math.round(h),
        retention: this.calculate(h, stability),
      });
    }
    return curve.getAll();
  },

  // getStabilityLabel() — Describe the stability level
  getStabilityLabel(stability) {
    if (stability >= 10) return 'Well learned';
    if (stability >= 5)  return 'Consolidating';
    if (stability >= 2)  return 'Fragile';
    return 'Just added';
  },
};

window.ForgettingCurve = ForgettingCurve;
