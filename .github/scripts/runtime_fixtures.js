// Synthetic feed data only. Keep actual information out of committed data.json.
module.exports = {
  "014-bills-due": { bills: [{ name: "Rent", due: "2026-12-20", amount: "$1000", every: "month" }] },
  "017-big-day-countdown": { days: [{ name: "Trip", date: "2027-01-01" }] },
  "024-sober-days": { start: "2026-11-04", perDay: 12, currency: "USD" },
  "025-cycle-day": { starts: ["2026-11-01", "2026-12-01"], length: 29 },
  "028-safe-to-spend": { budget: 500, currency: "USD", weekStarts: "sunday", spent: [{ day: "2026-12-19", amount: 23, label: "Lunch" }] },
  "029-card-of-the-day": { deck: "Study", cards: [{ front: "Question", back: "Answer" }] },
  "047-birthday-list": { people: [{ name: "Sam", date: "02-29" }] },
  "048-library-due": { books: [{ title: "Book", due: "2026-12-20" }] },
  "049-leftovers": { dishes: [{ name: "Dish", in: "2026-12-17" }] },
  "052-keep-in-touch": { people: [{ name: "Sam", last: "2026-12-10", every: 14 }] },
  "081-gift-ideas": { people: [{ name: "Sam", date: "2026-12-25", ideas: ["Book"] }] },
  "084-sticky-note": { note: "A test note" },
  "086-fuel-log": { units: "us", currency: "USD", fills: [{ date: "2026-12-01", odometer: 1000, gallons: 10, cost: 30 }, { date: "2026-12-10", odometer: 1300, gallons: 10, cost: 35 }] },
  "088-together-since": { since: "2024-02-29" },
};
