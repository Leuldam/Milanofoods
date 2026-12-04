export type StandardPackagingOption = {
  id: string;
  label: string;
  unitsPerPackage: number;
};

const STANDARD_PACK_SIZES = [6, 12, 24] as const;

export function getAdditionalPackagingOptions(configuredUnits: number[]): StandardPackagingOption[] {
  return STANDARD_PACK_SIZES
    .filter((units) => !configuredUnits.includes(units))
    .map((units) => ({
      id: `milano-pack-${units}`,
      label: `${units} Pack`,
      unitsPerPackage: units,
    }));
}

export function getStandardPackagingOption(id: string): StandardPackagingOption | undefined {
  const match = /^milano-pack-(6|12|24)$/.exec(id);
  if (!match) return undefined;

  const unitsPerPackage = Number(match[1]);
  return {
    id,
    label: `${unitsPerPackage} Pack`,
    unitsPerPackage,
  };
}
