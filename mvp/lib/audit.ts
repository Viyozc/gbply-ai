/**
 * GBP Health 审计引擎 —— 谷歌商家档案（Google Business Profile）健康度评分。
 * 六维权重：信息完整性18 / 视觉资产15 / 评论势能20 / 帖子活跃15 / 属性&Q&A17 / 本地信号15 = 100。
 * 纯函数，服务端客户端均可调用，零网络成本。
 */

export const MAX_PHOTOS = 20;
export const MAX_ATTRS = 20;

export type AuditDimension = { score: number; max: number };
export type GbpInput = {
  profileName: string;
  category: string;
  website: boolean;
  phone: boolean;
  hours: boolean;
  address: string;
  descriptionLen: number;
  attributes: number; // 已开启的属性数量 0-30
  logo: boolean;
  cover: boolean;
  photos: number; // 照片数量
  rating: number; // 0-5
  reviews: number; // 评论总数
  lastReviewDays: number; // 距最新评论天数
  responds: boolean; // 店主是否回复评论
  posts90: number; // 近 90 天 GMB 帖子数
  qaAnswered: number; // 已回答的 Q&A 数
  serviceArea: boolean; // 是否设置服务区域/地址
};
export type AuditResult = {
  total: number;
  dims: Record<string, AuditDimension>;
  tips: string[];
  grade: "A" | "B" | "C" | "D";
};

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

export function gradeFor(score: number): AuditResult["grade"] {
  if (score >= 85) return "A";
  if (score >= 70) return "B";
  if (score >= 55) return "C";
  return "D";
}

export function scoreGbp(input: GbpInput): AuditResult {
  const tips: string[] = [];
  const dims: Record<string, AuditDimension> = {};

  // 1) 信息完整性 (18)
  let info = 0;
  info += input.website ? 3 : 0;
  info += input.phone ? 2 : 0;
  info += input.hours ? 3 : 0;
  info += input.category ? 2 : 0;
  info += input.profileName ? 2 : 0;
  info += input.address ? 2 : 0;
  const dLen = input.descriptionLen || 0;
  info += dLen >= 200 ? 4 : dLen >= 80 ? 3 : dLen > 0 ? 1 : 0;
  if (!input.website) tips.push("Add your website — it's the #1 local ranking signal and builds trust.");
  if (!input.phone) tips.push("Add a phone number so mobile searchers can call with one tap.");
  if (!input.hours) tips.push("Set business hours — Google shows them prominently and they feed the 'open now' filter.");
  if (dLen < 200)
    tips.push(`Your description is ${dLen} chars. Aim for 200+ with services, service area, and local keywords.`);
  dims["Info completeness"] = { score: clamp(info, 0, 18), max: 18 };

  // 2) 视觉资产 (15)
  let visual = 0;
  visual += input.logo ? 4 : 0;
  visual += input.cover ? 4 : 0;
  visual += Math.round((Math.min(input.photos, MAX_PHOTOS) / MAX_PHOTOS) * 7);
  if (!input.logo) tips.push("Upload a logo — profiles with a logo get more direction requests.");
  if (!input.cover) tips.push("Add a cover photo; it's the first thing people see on your profile.");
  if (input.photos < 10)
    tips.push(`You have ${input.photos} photos. Profiles with 10+ photos get ~42% more direction requests.`);
  dims["Visual assets"] = { score: clamp(visual, 0, 15), max: 15 };

  // 3) 评论势能 (20)
  let rev = 0;
  rev += (clamp(input.rating, 0, 5) / 5) * 8;
  rev += (Math.min(input.reviews, 100) / 100) * 7;
  const rec = input.lastReviewDays;
  rev += rec <= 30 ? 3 : rec <= 90 ? 2 : rec <= 180 ? 1 : 0;
  rev += input.responds ? 2 : 0;
  if (input.rating < 4.3)
    tips.push(`Rating ${input.rating.toFixed(1)} — under 4.3 hurts; ask happy customers for reviews.`);
  if (input.reviews < 10)
    tips.push(`Only ${input.reviews} reviews. The local pack favors businesses with steady review velocity.`);
  if (!input.responds) tips.push("Reply to reviews — owners who respond rank better and build trust.");
  if (rec > 90) tips.push(`Latest review is ${rec} days old. Recent reviews signal an active business.`);
  dims["Review momentum"] = { score: clamp(Math.round(rev), 0, 20), max: 20 };

  // 4) 帖子活跃 (15)
  const postScore = Math.round((Math.min(input.posts90, 8) / 8) * 15);
  if (input.posts90 < 4)
    tips.push(`Only ${input.posts90} posts in 90 days. Weekly Google Posts keep the profile "fresh" in Google's eyes.`);
  dims["Post activity"] = { score: postScore, max: 15 };

  // 5) 属性 & Q&A (17)
  let attr = 0;
  attr += (Math.min(input.attributes, MAX_ATTRS) / MAX_ATTRS) * 12;
  attr += input.qaAnswered > 0 ? 5 : 0;
  if (input.attributes < 10)
    tips.push(
      `Only ${input.attributes} attributes set. Enable "Women-led", "Outdoor seating", etc. — they filter into searches.`
    );
  if (input.qaAnswered === 0)
    tips.push("Answer customer Q&A on your profile — unanswered questions show publicly and look neglected.");
  dims["Attributes & Q&A"] = { score: clamp(Math.round(attr), 0, 17), max: 17 };

  // 6) 本地信号 (15)
  let local = 0;
  local += input.serviceArea ? 6 : 0;
  local += input.address ? 5 : 0;
  local += input.website ? 4 : 0;
  if (!input.serviceArea)
    tips.push("Define your service area or address — it determines where you appear in local results.");
  dims["Local signals"] = { score: clamp(local, 0, 15), max: 15 };

  let total =
    dims["Info completeness"].score +
    dims["Visual assets"].score +
    dims["Review momentum"].score +
    dims["Post activity"].score +
    dims["Attributes & Q&A"].score +
    dims["Local signals"].score;

  if (tips.length === 0)
    tips.push("Healthy profile — keep posts and reviews coming to stay ahead of nearby competitors.");

  return { total, dims, tips, grade: gradeFor(total) };
}
