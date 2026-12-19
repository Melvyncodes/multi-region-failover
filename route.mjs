// A request gets at most one attempt per region. The next request starts fresh.
export async function routeRead(read) {
  const attempts = [];
  for (const region of ["East", "West"]) {
    try {
      const value = await read(region);
      attempts.push(region + " served");
      return {status: 200, region, value, attempts};
    } catch {
      attempts.push(region + " unavailable");
    }
  }
  return {status: 503, region: null, value: null, attempts};
}