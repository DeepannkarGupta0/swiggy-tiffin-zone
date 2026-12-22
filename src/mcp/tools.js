// Mock Swiggy MCP tool handlers.
// Every tool returns { success, data } like the real Swiggy MCP servers.
// State lives in the local store (dummy data, browser localStorage).

import { getState, setState } from '../store';
import {
  KITCHENS,
  SLOT_MENUS,
  FIXED_ITEMS,
  PLAN_MEALS,
  TARGET_SIGNUPS,
  REVIEW_TAGS,
  MEAL_OPTIONS,
  ADDON_ITEMS,
} from '../data/dummy';
import {
  monthlyTotal,
  perMeal,
  getRating,
  formatRs,
  dropModeLabel,
} from '../lib/pricing';
import { todayISO, addDaysISO } from '../lib/dates';
import { allLocations, resolveLocation, distanceFor } from '../lib/locations';
import { planEndDate, savedMealsCount, slotInfo, addonById } from '../lib/plan';

function findKitchen(id) {
  const kitchen = KITCHENS.find((k) => k.id === id);
  if (!kitchen) throw new Error(`Kitchen not found: ${id}`);
  return kitchen;
}

function requirePlan(state) {
  if (!state.plan) throw new Error('No active plan');
  return state.plan;
}

function priceSummary(kitchen, dropMode, meals = PLAN_MEALS) {
  return {
    dropMode,
    dropModeLabel: dropModeLabel(dropMode),
    perMeal: perMeal(kitchen, dropMode),
    perMealLabel: formatRs(perMeal(kitchen, dropMode)),
    monthly: monthlyTotal(kitchen, dropMode, meals),
    monthlyLabel: formatRs(monthlyTotal(kitchen, dropMode, meals)),
    mealsIncluded: meals,
    daysIncluded: 30,
  };
}

function countFor(state, loc) {
  const v = state.waitlistCounts?.[loc.id];
  return typeof v === 'number' ? v : loc.seedSignups || 0;
}

export const handlers = {
  get_addresses() {
    const state = getState();
    const loc = resolveLocation(state);
    return {
      success: true,
      data: {
        addresses: [
          {
            id: 'addr_' + loc.id,
            label: `PG · ${loc.area}`,
            area: loc.label,
            city: loc.city,
            pincode: loc.pincode,
            isDefault: true,
          },
        ],
        selectedLocationId: loc.id,
      },
    };
  },

  set_location(args = {}) {
    const state = getState();
    if (state.plan) {
      const planLoc = resolveLocation(state, state.plan.locationId);
      throw new Error(`You already have an active plan in ${planLoc.area}. Location can't change during a plan.`);
    }

    let loc;
    if (args.custom) {
      const area = String(args.custom.area || '').trim();
      const city = String(args.custom.city || '').trim() || 'India';
      if (area.length < 2) throw new Error('Enter your area or locality name');

      loc = allLocations(state).find(
        (l) => l.custom && l.area.toLowerCase() === area.toLowerCase() && l.city.toLowerCase() === city.toLowerCase()
      );

      if (!loc) {
        const id = 'custom-' + Date.now().toString(36);
        loc = {
          id,
          city,
          area,
          label: `${area}, ${city}`,
          pincode: '—',
          distances: { A: 0.8, B: 1.8, C: 3.0 },
          seedSignups: 29,
          custom: true,
        };
        setState({
          ...state,
          customLocations: [...state.customLocations, loc],
          waitlistCounts: { ...state.waitlistCounts, [id]: loc.seedSignups },
        });
      }
    } else {
      loc = allLocations(state).find((l) => l.id === args.locationId);
      if (!loc) throw new Error('Unknown location');
    }

    const latest = getState();
    if (latest.locationId !== loc.id) {
      setState({ ...latest, locationId: loc.id });
    }

    return {
      success: true,
      data: {
        locationId: loc.id,
        label: loc.label,
        area: loc.area,
        city: loc.city,
        custom: !!loc.custom,
      },
    };
  },

  search_tiffin_kitchens(args = {}) {
    const state = getState();
    const loc = resolveLocation(state);
    const dropMode = args.dropMode === 'building' ? 'building' : 'door';
    const kitchens = KITCHENS.map((k) => {
      const rating = getRating(k, state.reviews, loc.id);
      return {
        id: k.id,
        name: k.name,
        area: loc.label,
        distanceKm: distanceFor(k, loc),
        fssai: k.fssai,
        tags: k.tags,
        widerMenu: k.widerMenu,
        rating: { avg: Number(rating.avg.toFixed(2)), count: rating.count },
        ...priceSummary(k, dropMode, 60),
        oneMealDay: priceSummary(k, dropMode, 30),
      };
    });
    return {
      success: true,
      data: {
        location: { id: loc.id, area: loc.area, city: loc.city, label: loc.label },
        area: loc.label,
        planName: 'Tiffin Zone · 30-day plan',
        planDays: 30,
        mealOptions: MEAL_OPTIONS,
        gstNote: 'Prices before GST (5% vs 18% unresolved)',
        kitchens,
      },
    };
  },

  get_kitchen_menu(args = {}) {
    const state = getState();
    const loc = resolveLocation(state);
    const kitchen = findKitchen(args.kitchenId);
    return {
      success: true,
      data: {
        location: { id: loc.id, label: loc.label },
        kitchen: {
          id: kitchen.id,
          name: kitchen.name,
          distanceKm: distanceFor(kitchen, loc),
          fssai: kitchen.fssai,
          widerMenu: kitchen.widerMenu,
        },
        fixedItems: FIXED_ITEMS,
        menus: SLOT_MENUS,
        mealOptions: MEAL_OPTIONS,
        addons: ADDON_ITEMS,
        pricing: {
          door: priceSummary(kitchen, 'door', 60),
          building: priceSummary(kitchen, 'building', 60),
          oneMealDoor: priceSummary(kitchen, 'door', 30),
          oneMealBuilding: priceSummary(kitchen, 'building', 30),
        },
        note: 'Every plan runs 30 days: 2 meals/day = 60 meals, 1 meal/day = 30 meals. Fixed kitchen menu. Swap with a Swiggy add-on (pay extra) or skip a meal (added to the end).',
      },
    };
  },

  get_kitchen_reviews(args = {}) {
    const state = getState();
    const loc = resolveLocation(state);
    const kitchen = findKitchen(args.kitchenId);
    const rating = getRating(kitchen, state.reviews, loc.id);
    const reviews = state.reviews.filter((r) => r.kitchenId === kitchen.id && r.locationId === loc.id);
    return {
      success: true,
      data: {
        location: { id: loc.id, label: loc.label },
        kitchenId: kitchen.id,
        summary: { avg: Number(rating.avg.toFixed(2)), count: rating.count },
        reviews,
      },
    };
  },

  join_waitlist(args = {}) {
    const state = getState();
    const loc = resolveLocation(state);
    if (state.user && state.user.locationId === loc.id) {
      throw new Error(`You are already on the waitlist in ${loc.area}`);
    }

    const name = (args.name || '').trim();
    const phone = (args.phone || '').replace(/\D/g, '');
    const pg = (args.pg || '').trim();

    if (name.length < 2) throw new Error('Please enter your name');
    if (!/^[6-9]\d{9}$/.test(phone)) throw new Error('Enter a valid 10-digit mobile number');
    if (!pg) throw new Error('Pick your PG or building');

    const count = countFor(state, loc) + 1;
    setState({
      ...state,
      user: { name, phone, pg, locationId: loc.id, joinedAt: todayISO() },
      waitlistCounts: { ...state.waitlistCounts, [loc.id]: count },
    });

    return {
      success: true,
      data: {
        locationId: loc.id,
        area: loc.label,
        position: count,
        count,
        target: TARGET_SIGNUPS,
        unlocked: count >= TARGET_SIGNUPS,
        message:
          count >= TARGET_SIGNUPS
            ? `Pilot unlocked in ${loc.area}! ${TARGET_SIGNUPS}+ sign-ups reached.`
            : `${TARGET_SIGNUPS - count} more sign-ups to unlock the pilot in ${loc.area}.`,
      },
    };
  },

  start_tiffin_plan(args = {}) {
    const state = getState();
    const loc = resolveLocation(state);
    if (!state.user) throw new Error('Join the waitlist first');
    if (state.user.locationId !== loc.id) throw new Error(`Join the waitlist in ${loc.area} first`);
    if (countFor(state, loc) < TARGET_SIGNUPS) {
      throw new Error(`Pilot unlocks at ${TARGET_SIGNUPS} sign-ups in ${loc.area}`);
    }
    if (state.plan) throw new Error('You already have an active plan');

    const kitchen = findKitchen(args.kitchenId);
    const dropMode = args.dropMode === 'building' ? 'building' : 'door';
    const mealOpt = MEAL_OPTIONS.find((o) => o.id === args.mealOption);
    if (!mealOpt) throw new Error('Choose how you want to eat: Lunch + Dinner, Lunch only or Dinner only');
    const today = todayISO();
    const startDate = args.startDate || today;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) throw new Error('Pick a valid start date');
    if (startDate < today) throw new Error('Start date cannot be in the past');

    const plan = {
      id: 'TZ-1042',
      locationId: loc.id,
      area: loc.area,
      city: loc.city,
      kitchenId: kitchen.id,
      dropMode,
      startDate,
      mealOption: mealOpt.id,
      slots: mealOpt.slots,
      mealsPerDay: mealOpt.mealsPerDay,
      mealsPerCycle: mealOpt.meals,
      totalMeals: mealOpt.meals,
      days: 30,
      month: 1,
      pausedDates: [],
      skips: [],
      swaps: [],
      reports: [],
      createdAt: new Date().toISOString(),
    };

    setState({ ...state, plan });

    return {
      success: true,
      data: {
        plan,
        pricing: priceSummary(kitchen, dropMode, mealOpt.meals),
        endDate: planEndDate(plan),
        message: `${mealOpt.label} · ${dropModeLabel(dropMode)} · ${formatRs(monthlyTotal(kitchen, dropMode, mealOpt.meals))} for 30 days (${mealOpt.meals} meals), before GST`,
      },
    };
  },

  pause_tiffin(args = {}) {
    const state = getState();
    const plan = requirePlan(state);
    const date = args.date;
    const today = todayISO();

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Pick a valid date');
    if (date <= today) throw new Error('Pause needs at least 1 day notice');
    if (plan.pausedDates.includes(date)) throw new Error('That day is already paused');

    const pausedDates = [...plan.pausedDates, date].sort();
    const next = { ...plan, pausedDates };
    setState({ ...state, plan: next });

    return {
      success: true,
      data: { pausedDates, date, endDate: planEndDate(next), savedMeals: savedMealsCount(next) },
    };
  },

  resume_tiffin(args = {}) {
    const state = getState();
    const plan = requirePlan(state);
    const date = args.date;
    if (!plan.pausedDates.includes(date)) throw new Error('That day is not paused');

    const pausedDates = plan.pausedDates.filter((d) => d !== date);
    const next = { ...plan, pausedDates };
    setState({ ...state, plan: next });

    return {
      success: true,
      data: { pausedDates, date, endDate: planEndDate(next), savedMeals: savedMealsCount(next) },
    };
  },

  skip_meal(args = {}) {
    const state = getState();
    const plan = requirePlan(state);
    const date = args.date || todayISO();
    const slot = args.slot;
    if (!slotInfo(slot) || !plan.slots.includes(slot)) {
      throw new Error(`${slotInfo(slot).label} is not part of your plan`);
    }
    if (date !== todayISO()) throw new Error('Meals can only be changed for today');
    if (plan.pausedDates.includes(date)) throw new Error('Today is paused');
    if (
      plan.skips.some((s) => s.date === date && s.slot === slot) ||
      plan.swaps.some((s) => s.date === date && s.slot === slot)
    ) {
      throw new Error('This meal is already changed — undo it first');
    }

    const entry = {
      id: 'sk_' + Date.now() + '_' + slot,
      date,
      slot,
      mode: 'skip',
      createdAt: new Date().toISOString(),
    };
    const next = { ...plan, skips: [...(plan.skips || []), entry] };
    setState({ ...state, plan: next });

    return {
      success: true,
      data: {
        plan: next,
        endDate: planEndDate(next),
        savedMeals: savedMealsCount(next),
        message: `${slotInfo(slot).label} skipped · 1 meal added to the end`,
      },
    };
  },

  swap_meal_addon(args = {}) {
    const state = getState();
    const plan = requirePlan(state);
    const date = args.date || todayISO();
    const slot = args.slot;
    const addon = addonById(args.addonId);
    if (!addon) throw new Error('Pick an add-on item');
    if (!slotInfo(slot) || !plan.slots.includes(slot)) {
      throw new Error(`${slotInfo(slot).label} is not part of your plan`);
    }
    if (date !== todayISO()) throw new Error('Meals can only be changed for today');
    if (plan.pausedDates.includes(date)) throw new Error('Today is paused');
    if (
      plan.skips.some((s) => s.date === date && s.slot === slot) ||
      plan.swaps.some((s) => s.date === date && s.slot === slot)
    ) {
      throw new Error('This meal is already changed — undo it first');
    }

    const entry = {
      id: 'sw_' + Date.now() + '_' + slot,
      date,
      slot,
      addonId: addon.id,
      addonName: addon.name,
      extra: addon.swapExtra,
      price: addon.price,
      createdAt: new Date().toISOString(),
    };
    const next = { ...plan, swaps: [...(plan.swaps || []), entry] };
    setState({ ...state, plan: next });

    return {
      success: true,
      data: {
        plan: next,
        endDate: planEndDate(next),
        message: `${slotInfo(slot).label} swapped with ${addon.name} · paid +${formatRs(addon.swapExtra)} (dummy)`,
      },
    };
  },

  order_paid_addon(args = {}) {
    const state = getState();
    const plan = requirePlan(state);
    const date = args.date || todayISO();
    const slot = args.slot;
    const addon = addonById(args.addonId);
    if (!addon) throw new Error('Pick an add-on item');
    if (!slotInfo(slot) || !plan.slots.includes(slot)) {
      throw new Error(`${slotInfo(slot).label} is not part of your plan`);
    }
    if (date !== todayISO()) throw new Error('Meals can only be changed for today');
    if (plan.pausedDates.includes(date)) throw new Error('Today is paused');
    if (
      plan.skips.some((s) => s.date === date && s.slot === slot) ||
      plan.swaps.some((s) => s.date === date && s.slot === slot)
    ) {
      throw new Error('This meal is already changed — undo it first');
    }

    const entry = {
      id: 'sp_' + Date.now() + '_' + slot,
      date,
      slot,
      mode: 'skip_paid',
      addonId: addon.id,
      addonName: addon.name,
      price: addon.price,
      createdAt: new Date().toISOString(),
    };
    const next = { ...plan, skips: [...(plan.skips || []), entry] };
    setState({ ...state, plan: next });

    return {
      success: true,
      data: {
        plan: next,
        endDate: planEndDate(next),
        savedMeals: savedMealsCount(next),
        message: `Add-on ${addon.name} ordered for ${slotInfo(slot).label.toLowerCase()} · paid ${formatRs(addon.price)} (dummy) · 1 meal added to the end`,
      },
    };
  },

  undo_meal_change(args = {}) {
    const state = getState();
    const plan = requirePlan(state);
    const date = args.date || todayISO();
    const slot = args.slot;
    const skips = (plan.skips || []).filter((s) => !(s.date === date && s.slot === slot));
    const swaps = (plan.swaps || []).filter((s) => !(s.date === date && s.slot === slot));
    if (skips.length === (plan.skips || []).length && swaps.length === (plan.swaps || []).length) {
      throw new Error('No change found for this meal');
    }
    const next = { ...plan, skips, swaps };
    setState({ ...state, plan: next });

    return {
      success: true,
      data: {
        plan: next,
        endDate: planEndDate(next),
        savedMeals: savedMealsCount(next),
        message: `${slotInfo(slot).label} restored to the regular tiffin`,
      },
    };
  },

  report_missed_tiffin(args = {}) {
    const state = getState();
    const plan = requirePlan(state);
    const resolution = args.resolution;
    if (!['redelivery', 'refund'].includes(resolution)) throw new Error('Choose re-delivery or refund');

    const today = todayISO();
    if (plan.reports.some((r) => r.date === today)) {
      throw new Error("You already reported today's meal");
    }

    const ticket = {
      id: 'TZ-' + (2101 + plan.reports.length),
      date: today,
      resolution,
      status:
        resolution === 'redelivery'
          ? 'Re-delivery scheduled for tonight'
          : 'Refund will be adjusted in next bill',
    };

    setState({ ...state, plan: { ...plan, reports: [...plan.reports, ticket] } });

    return { success: true, data: { ticket } };
  },

  renew_plan() {
    const state = getState();
    const plan = requirePlan(state);
    if (plan.month >= 2) throw new Error('Already renewed for month 2');

    const next = { ...plan, month: 2 };
    setState({ ...state, plan: next });

    return {
      success: true,
      data: { month: 2, message: 'Month 2 confirmed', plan: next, endDate: planEndDate(next) },
    };
  },

  swap_kitchen(args = {}) {
    const state = getState();
    const plan = requirePlan(state);
    const kitchen = findKitchen(args.kitchenId);
    if (plan.kitchenId === kitchen.id) throw new Error('This is already your kitchen');

    const next = { ...plan, kitchenId: kitchen.id };
    setState({ ...state, plan: next });

    return {
      success: true,
      data: {
        plan: next,
        pricing: priceSummary(kitchen, plan.dropMode, plan.mealsPerCycle || 30),
        message: `Swapped to ${kitchen.name}`,
      },
    };
  },

  submit_review(args = {}) {
    const state = getState();
    const loc = resolveLocation(state);
    if (!state.user) throw new Error('Join the waitlist first to write a review');

    const kitchen = findKitchen(args.kitchenId);
    const stars = Number(args.stars);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw new Error('Pick a star rating from 1 to 5');

    const tags = Array.isArray(args.tags) ? args.tags.filter((t) => REVIEW_TAGS.includes(t)) : [];
    const text = String(args.text || '').trim().slice(0, 400);
    const verified = !!(
      state.plan &&
      state.plan.locationId === loc.id &&
      state.plan.kitchenId === kitchen.id
    );

    const review = {
      id: 'rev_u_' + Date.now(),
      kitchenId: kitchen.id,
      locationId: loc.id,
      author: state.user.name,
      stars,
      tags,
      text,
      date: todayISO(),
      verified,
    };

    const reviews = [review, ...state.reviews];
    setState({ ...state, reviews });

    const rating = getRating(kitchen, reviews, loc.id);
    return {
      success: true,
      data: {
        review,
        summary: { avg: Number(rating.avg.toFixed(2)), count: rating.count },
      },
    };
  },
};
