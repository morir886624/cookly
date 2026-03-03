const UNIT_FAMILIES = {
  weight: { base: 'g', units: { mg: 0.001, g: 1, kg: 1000 } },
  volume: { base: 'ml', units: { ml: 1, cl: 10, dl: 100, L: 1000, l: 1000 } },
  culinary: { base: 'c. à café', units: { 'c. à café': 1, 'c. à soupe': 3, tasse: 48 } },
};

/**
 * Converts a quantity+unit to its family's base unit.
 * Returns { value, baseUnit, family } or null if the unit is unknown.
 *
 * @param {number} quantity
 * @param {string} unit
 * @returns {{ value: number, baseUnit: string, family: string } | null}
 */
export const toBaseUnit = (quantity, unit) => {
  for (const [family, { base, units }] of Object.entries(UNIT_FAMILIES)) {
    if (unit in units) {
      return { value: quantity * units[unit], baseUnit: base, family };
    }
  }
  return null;
};
