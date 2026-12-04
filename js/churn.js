/**
 * Calculates a customer's predictive churn score (0–100%), classifies their risk level,
 * identifies contributing risk factors, and suggests a targeted retention action.
 */
function calculateChurnDiagnostic(customer) {
  let score = 0;
  const riskFactors = [];

  //Extract and normalize customer engagement, support, and satisfaction metrics
  const usageTime = Number(customer.usage_time_min) || 0;
  const tickets = Number(customer.error_tickets) || 0;
  const csat = Number(customer.csat_score) || 3;

  // 1 - Evaluate monthly platform usage
  if (usageTime < 60) {
    score += 25;
    riskFactors.push(`Low platform engagement over the last month (${usageTime} min).`);
  } else if (usageTime < 80) {
    score += 10;
    riskFactors.push(`Moderate/below-target platform usage (${usageTime} min).`);
  }

  // 2 - Evaluate technical error tickets
  if (tickets >= 4) {
    score += 35;
    riskFactors.push(`High number of reported technical failures (${tickets} tickets).`);
  } else if (tickets >= 2) {
    score += 18;
    riskFactors.push(`Recurring technical support tickets (${tickets} tickets).`);
  }

  // 3 - Evaluate Customer Satisfaction (CSAT 1–5)
  if (csat <= 2) {
    score += 28.5;
    riskFactors.push(`Critical dissatisfaction level recorded in CSAT (${csat}/5).`);
  } else if (csat === 3) {
    score += 12;
    riskFactors.push(`Neutral customer satisfaction rating (${csat}/5).`);
  }

  //Cap final score at 100% with one decimal place
  const churn_score = Math.min(100, Number(score.toFixed(1)));

  //Classify risk tier based on score thresholds
  let risk_level = "Low";
  if (churn_score >= 70) {
    risk_level = "Critical";
  } else if (churn_score >= 45) {
    risk_level = "Medium";
  }

  //Recommend an automated decision support intervention
  let recommended_action = "Monthly Preventive Follow-up";
  if (tickets >= 3 || churn_score >= 75) {
    recommended_action = "Schedule Immediate Support Call";
  } else if (usageTime < 60) {
    recommended_action = "Offer Training / Onboarding Session";
  } else if (churn_score >= 45) {
    recommended_action = "Apply Retention Discount / Offer";
  }

  //Fallback message when all metrics are within healthy ranges
  if (riskFactors.length === 0) {
    riskFactors.push("No critical churn indicators detected in current metrics.");
  }

  return {
    churn_score,
    risk_level,
    riskFactors,
    recommended_action
  };
}