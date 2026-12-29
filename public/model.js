(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.WorkforceModel = model;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const specialties = {
    icu: { name: 'ICU RN', rate: 65, low: 62, high: 69, supply: 22 },
    med: { name: 'Med-Surg RN', rate: 52, low: 48, high: 56, supply: 84 },
    er: { name: 'Emergency RN', rate: 63, low: 59, high: 67, supply: 37 },
    cna: { name: 'CNA', rate: 26, low: 23, high: 29, supply: 110 }
  };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  function number(v, min, max) {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) throw new Error('Invalid numeric input');
    return v;
  }
  function specialty(key) {
    if (!Object.hasOwn(specialties, key)) throw new Error('Unknown specialty');
    return specialties[key];
  }
  function forecast({ role, hourlyRate, leadHours, shifts = 20, internal = 6 }) {
    const spec = specialty(role);
    number(hourlyRate, 0, 500); number(leadHours, 0, 720);
    number(shifts, 0, 10000); number(internal, 0, 10000);
    if (!Number.isInteger(shifts) || !Number.isInteger(internal)) throw new Error('Shift counts must be whole numbers');
    const internalCovered = Math.min(shifts, internal);
    const external = shifts - internalCovered;
    // Illustrative formula only; not trained, calibrated or appropriate for actual staffing decisions.
    const probability = clamp(Math.round(62 + (hourlyRate - spec.rate) * 3.2 + leadHours / 4), 10, 97);
    const expected = Math.round(external * probability / 100);
    return { role, shifts, internalCovered, external, fillProbability: external ? probability : null, expectedExternalFills: expected, remainingRisk: external - expected, externalSpendIfFilled: external * hourlyRate * 12, recommendedRate: spec.rate, source: 'synthetic simulation' };
  }
  function recurringRevenue(facilities, monthlyPrice, partners, annualPrice) {
    [facilities, monthlyPrice, partners, annualPrice].forEach(v => number(v, 0, 100000000));
    if (!Number.isInteger(facilities) || !Number.isInteger(partners)) throw new Error('Counts must be whole numbers');
    const facilityARR = facilities * monthlyPrice * 12, partnerARR = partners * annualPrice;
    return { facilityARR, partnerARR, total: facilityARR + partnerARR };
  }
  function api(endpoint, payload) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('Expected a JSON object');
    switch (endpoint) {
      case 'shift-fill-forecast': return forecast(payload);
      case 'market-benchmark': { const s = specialty(payload.role); return { role: payload.role, medianHourlyRate: s.rate, range: [s.low, s.high], currency: 'USD', source: 'synthetic simulation' }; }
      case 'workforce-availability': return { role: payload.role, estimatedAvailable: specialty(payload.role).supply, source: 'synthetic simulation' };
      case 'credential-status':
        if (payload.professionalRef !== 'demo_001') throw new Error('Only fictional professional demo_001 is supported');
        return { professionalRef: 'demo_001', licenseStatus: 'simulated active', facilityEligibility: 'requires review', source: 'synthetic simulation' };
      default: throw new Error('Unknown endpoint');
    }
  }
  return { specialties, forecast, recurringRevenue, api };
});
