import { TourMember } from '../types';

/**
 * Determines whether a passenger counts toward the room-sharing PAX threshold.
 * - Adults (12+ yrs or unspecified age): Counted (100% fare)
 * - Children 8-11 yrs (82% slab): Counted ("82% ho to ginna")
 * - Children < 8 yrs (50% 5-7 yrs & 0% <5 yrs): NOT counted ("isse niche me 2 hi ginna")
 */
export const isRoomEligibleMember = (ageVal: string | number | undefined): boolean => {
  const ageStr = String(ageVal ?? '').trim();
  if (ageStr === '') return true; // Default adult
  const ageNum = Number(ageStr);
  if (isNaN(ageNum) || ageNum < 0) return true;
  return ageNum >= 8;
};

export const getRoomEligiblePaxCount = (members: Pick<TourMember, 'age'>[]): number => {
  if (!Array.isArray(members) || members.length === 0) return 0;
  return members.filter((m) => isRoomEligibleMember(m.age)).length;
};

/**
 * Room pricing rule based on room-eligible PAX (Adults + 8-11y 82% kids):
 * - 1 or 2 PAX: Full room surcharge (e.g. ₹3,000)
 * - 3 PAX: Half room surcharge (e.g. ₹1,500)
 * - 4+ PAX: FREE (₹0) even when separate room is added
 */
export const calculateRoomUnitCharge = (
  eligiblePaxCount: number,
  baseCoupleSurcharge: number = 3000
): number => {
  const base = Math.max(0, Number(baseCoupleSurcharge) || 0);
  if (eligiblePaxCount >= 4) return 0;
  if (eligiblePaxCount === 3) return Math.round(base / 2);
  return base;
};
