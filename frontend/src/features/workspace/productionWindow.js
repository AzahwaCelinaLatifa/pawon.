export function productionWindow(portions, schedule) {
  const { units, portionsPerBatch, minutesPerBatch, packing, transit, buffer } = schedule;
  const batch = Math.ceil(portions / portionsPerBatch);
  const cooking = Math.ceil(batch / units) * minutesPerBatch;
  const prep = cooking + packing + transit + buffer;
  return { batch, cooking, prep };
}

export function minutesBetween(from, to) {
  return (Date.parse(to + ':00+07:00') - Date.parse(from + ':00+07:00')) / 60000;
}
