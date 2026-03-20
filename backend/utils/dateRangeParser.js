const MONTHS = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

function parseMonthDay(value) {
  if (!value || !value.trim()) {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  let day = 15;

  if (normalized.includes('early') || normalized.includes('beginning')) {
    day = 1;
  } else if (normalized.includes('end')) {
    day = 28;
  } else if (normalized.includes('mid')) {
    day = 15;
  }

  const monthName = Object.keys(MONTHS).find((month) => normalized.includes(month));
  if (!monthName) {
    return null;
  }

  return {
    month: MONTHS[monthName],
    day,
  };
}

function parseDateRange(value) {
  if (!value || !value.trim()) {
    return null;
  }

  const parts = value
    .split(/\s*→\s*|\s+to\s+|\s+-\s+/i)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 1) {
    const point = parseMonthDay(parts[0]);
    if (!point) {
      return null;
    }

    return {
      start_month: point.month,
      start_day: point.day,
      end_month: point.month,
      end_day: point.day,
      display: `${point.month}/${point.day}`,
    };
  }

  if (parts.length !== 2) {
    return null;
  }

  const start = parseMonthDay(parts[0]);
  const end = parseMonthDay(parts[1]);

  if (!start || !end) {
    return null;
  }

  return {
    start_month: start.month,
    start_day: start.day,
    end_month: end.month,
    end_day: end.day,
    display: `${start.month}/${start.day} - ${end.month}/${end.day}`,
  };
}

module.exports = {
  MONTHS,
  parseMonthDay,
  parseDateRange,
};
