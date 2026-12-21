function allocateEnergy(energies, beta, floors) {
  if (energies.length !== floors.length || !Number.isFinite(beta) || beta < 0 ||
      energies.some(e => !Number.isFinite(e) || e < 0) ||
      floors.some(f => !Number.isFinite(f) || f < 0 || f >= 1)) {
    throw new RangeError('Invalid DESA allocation inputs');
  }

  const sum = values => values.reduce((a, b) => a + b, 0);
  const active = energies.flatMap((e, i) => e > 0 ? [i] : []);
  const bound = energies.map(() => false);
  if (!active.length) {
    const zeros = () => energies.map(() => 0);
    return {original: zeros(), reference: zeros(), target: zeros(), bound, scale: zeros()};
  }

  // Scale by the largest weight before normalizing to keep exponentiation stable.
  const normalize = weights => {
    const total = sum(weights);
    return weights.map(w => w / total);
  };
  const peak = Math.max(...energies);
  const original = normalize(energies.map(e => e / peak));
  const pivot = beta > 1 ? Math.min(...active.map(i => energies[i])) : peak;
  const reference = beta === 0 ? original.slice() : normalize(energies.map(e =>
    e > 0 ? Math.exp((1 - beta) * (Math.log(e) - Math.log(pivot))) : 0
  ));

  // Algorithm 2 with unit mass. Only strictly violated floors trigger a clamp.
  const lower = original.map((a, i) => a * floors[i]);
  const target = reference.slice();
  let free = active, remaining = 1;
  while (free.length) {
    const violated = free.filter(i => target[i] < lower[i]);
    if (!violated.length) break;
    for (const i of violated) {
      bound[i] = true;
      target[i] = lower[i];
      remaining -= lower[i];
    }
    free = free.filter(i => !bound[i]);
    const weight = sum(free.map(i => reference[i]));
    for (const i of free) target[i] = remaining * reference[i] / weight;
  }

  const scale = original.map((a, i) => a > 0 ? Math.sqrt(target[i]) / Math.sqrt(a) : 0);
  return {original, reference, target, bound, scale};
}
