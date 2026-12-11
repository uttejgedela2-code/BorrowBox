import { useMemo, useState } from 'react';

const DAY_MS = 24 * 60 * 60 * 1000;
const toKey = (date) => date.toISOString().slice(0, 10);
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

// A simple month calendar. Days inside an approved booking are shown as "booked".
export default function AvailabilityCalendar({ bookings = [] }) {
  const now = new Date();
  const [cursor, setCursor] = useState({ year: now.getUTCFullYear(), month: now.getUTCMonth() });

  const bookedDays = useMemo(() => {
    const days = new Set();
    bookings.forEach((b) => {
      const end = new Date(b.endDate).getTime();
      for (let t = new Date(b.startDate).getTime(); t <= end; t += DAY_MS) {
        days.add(toKey(new Date(t)));
      }
    });
    return days;
  }, [bookings]);

  const { year, month } = cursor;
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const todayKey = toKey(new Date());
  const label = new Date(Date.UTC(year, month, 1)).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const shiftMonth = (delta) => {
    const d = new Date(Date.UTC(year, month + delta, 1));
    setCursor({ year: d.getUTCFullYear(), month: d.getUTCMonth() });
  };

  return (
    <div className="calendar">
      <div className="calendar-head">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => shiftMonth(-1)} aria-label="Previous month">‹</button>
        <strong>{label}</strong>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => shiftMonth(1)} aria-label="Next month">›</button>
      </div>
      <div className="calendar-grid">
        {WEEKDAYS.map((d) => (
          <span key={d} className="calendar-weekday">{d}</span>
        ))}
        {cells.map((day, index) => {
          if (day === null) return <span key={`blank-${index}`} />;
          const key = toKey(new Date(Date.UTC(year, month, day)));
          const classes = ['calendar-day', bookedDays.has(key) ? 'booked' : '', key === todayKey ? 'today' : ''].join(' ');
          return (
            <span key={key} className={classes} title={bookedDays.has(key) ? 'Already booked' : 'Free'}>
              {day}
            </span>
          );
        })}
      </div>
      <p className="calendar-legend">
        <span className="legend-dot booked" /> Booked
        <span className="legend-dot" /> Free
      </p>
    </div>
  );
}
