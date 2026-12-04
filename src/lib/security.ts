import crypto from "node:crypto";

export const SEVERITY_WEIGHTS: Record<string, number> = {
  critical: 500,
  high: 300,
  medium: 150,
  low: 50,
  info: 15,
};

export const DEFAULT_CVSS: Record<string, number> = {
  critical: 9.6,
  high: 8.1,
  medium: 5.8,
  low: 3.1,
  info: 0.0,
};

/**
 * Proposal formula:
 * Report points = severity weight * validity (accepted reports only) + bonus for clear proof and fix advice.
 */
export function calculateReportPoints(params: {
  severity: string;
  status: string;
  validity?: number;
  proof: string;
  suggestedFix: string;
}): { points: number; bonus: number } {
  if (params.status !== "accepted" && params.status !== "fixed") {
    return { points: 0, bonus: 0 };
  }
  const weight = SEVERITY_WEIGHTS[params.severity] ?? 50;
  const validity = params.validity ?? 1.0;

  let bonus = 0;
  if (params.proof.trim().length >= 60) bonus += 25;
  if (params.suggestedFix.trim().length >= 50) bonus += 25;

  const points = Math.round(weight * validity + bonus);
  return { points, bonus };
}

/**
 * Proposal formula:
 * Practice points = base * (1 + speed bonus) - hint penalty
 */
export function calculatePracticePoints(params: {
  basePoints: number;
  timeTakenSec: number;
  hintsUsed: number;
}): number {
  const targetFastSec = 600; // 10 min benchmark
  const speedRatio = Math.max(0, (targetFastSec - params.timeTakenSec) / targetFastSec);
  const speedBonus = Math.min(0.5, Number((speedRatio * 0.5).toFixed(2)));
  const hintPenalty = params.hintsUsed * 20;
  return Math.max(10, Math.round(params.basePoints * (1 + speedBonus) - hintPenalty));
}

export function hashFlag(flag: string): string {
  return crypto.createHash("sha256").update(flag.trim()).digest("hex");
}

/**
 * Scope checker: validates a target asset against program in-scope and out-of-scope rules.
 * Out-of-scope testing is blocked or flagged per proposal safety rules.
 */
export function checkTargetScope(
  target: string,
  inScope: string[],
  outOfScope: string[]
): { inScope: boolean; blocked: boolean; matchedRule: string | null; reason: string } {
  const normalized = target.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
  if (!normalized) {
    return { inScope: false, blocked: true, matchedRule: null, reason: "Empty target asset" };
  }

  const matchesPattern = (pattern: string, value: string): boolean => {
    const p = pattern.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
    if (p.startsWith("*.")) {
      const suffix = p.slice(1); // .example.com
      return value.endsWith(suffix) || value === p.slice(2);
    }
    return value === p || value.includes(p);
  };

  for (const rule of outOfScope) {
    if (matchesPattern(rule, normalized)) {
      return {
        inScope: false,
        blocked: true,
        matchedRule: rule,
        reason: `Target "${normalized}" matches out-of-scope exclusion "${rule}". Testing blocked.`,
      };
    }
  }

  for (const rule of inScope) {
    if (matchesPattern(rule, normalized)) {
      return {
        inScope: true,
        blocked: false,
        matchedRule: rule,
        reason: `Authorized: "${normalized}" matches in-scope rule "${rule}".`,
      };
    }
  }

  return {
    inScope: false,
    blocked: true,
    matchedRule: null,
    reason: `Target "${normalized}" is not listed in authorized scope. Out-of-scope testing is prohibited.`,
  };
}

export function canAccessPrivateProgram(user: {
  role: string;
  rank: number;
  nda_signed: number | boolean;
  identity_verified: number | boolean;
}, minRank: number): { allowed: boolean; reasons: string[] } {
  if (user.role === "admin" || user.role === "company") {
    return { allowed: true, reasons: [] };
  }
  const reasons: string[] = [];
  if (!user.identity_verified) reasons.push("Identity verification required");
  if (!user.nda_signed) reasons.push("Platform NDA signature required");
  if (user.rank < minRank) reasons.push(`Minimum rank ${minRank} required (current: ${user.rank})`);
  return { allowed: reasons.length === 0, reasons };
}
