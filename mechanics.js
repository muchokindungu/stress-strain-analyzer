const toRad = (deg) => (deg * Math.PI) / 180;
const toDeg = (rad) => (rad * 180) / Math.PI;

function normalizeAngleDeg(deg) {
  let a = ((((deg + 180) % 360) + 360) % 360) - 180;
  if (a <= -180) a += 360;
  return a;
}

export function transformStress({ sigmaX, sigmaY, tauXY, thetaDeg }) {
  const center = (sigmaX + sigmaY) / 2;
  const halfDiff = (sigmaX - sigmaY) / 2;
  const radius = Math.hypot(halfDiff, tauXY);

  const sigma1 = center + radius;
  const sigma2 = center - radius;
  const tauMax = radius;

  const normalAt = (deg) => {
    const twoRad = toRad(2 * deg);
    return center + halfDiff * Math.cos(twoRad) + tauXY * Math.sin(twoRad);
  };

  const thetaA = 0.5 * toDeg(Math.atan2(2 * tauXY, sigmaX - sigmaY));
  const thetaB = thetaA + 90;
  const [rawP1, rawP2] =
    normalAt(thetaA) >= normalAt(thetaB) ? [thetaA, thetaB] : [thetaB, thetaA];

  const thetaPrincipal1Deg = normalizeAngleDeg(rawP1);
  const thetaPrincipal2Deg = normalizeAngleDeg(rawP2);
  const thetaPrincipalDeg = thetaPrincipal1Deg;

  const twoTheta = toRad(2 * thetaDeg);
  const sigmaXPrime =
    center + halfDiff * Math.cos(twoTheta) + tauXY * Math.sin(twoTheta);
  const tauXPrimeYPrime =
    -halfDiff * Math.sin(twoTheta) + tauXY * Math.cos(twoTheta);
  const sigmaYPrime =
    center - halfDiff * Math.cos(twoTheta) - tauXY * Math.sin(twoTheta);

  return {
    center,
    radius,
    sigma1,
    sigma2,
    tauMax,
    thetaPrincipalDeg,
    thetaPrincipal1Deg,
    thetaPrincipal2Deg,
    sigmaXPrime,
    sigmaYPrime,
    tauXPrimeYPrime,
  };
}

export function rectangularRosette({ epsA, epsB, epsC }) {
  const epsX = epsA;
  const epsY = epsC;
  const gammaXY = 2 * epsB - (epsA + epsC);
  return { epsX, epsY, gammaXY };
}

export function deltaRosette({ epsA, epsB, epsC }) {
  const epsX = epsA;
  const epsY = (2 * epsB + 2 * epsC - epsA) / 3;
  const gammaXY = (2 / Math.sqrt(3)) * (epsB - epsC);
  return { epsX, epsY, gammaXY };
}

export function planeStressFromStrain({ epsX, epsY, gammaXY, eGPa, nu }) {
  const eMPa = eGPa * 1000;
  const centerEps = (epsX + epsY) / 2;
  const halfDiffEps = (epsX - epsY) / 2;
  const radiusEps = Math.hypot(halfDiffEps, gammaXY / 2);

  const eps1 = centerEps + radiusEps;
  const eps2 = centerEps - radiusEps;
  const gammaMax = 2 * radiusEps;

  const strainAt = (deg) => {
    const twoRad = toRad(2 * deg);
    return (
      centerEps +
      halfDiffEps * Math.cos(twoRad) +
      (gammaXY / 2) * Math.sin(twoRad)
    );
  };

  const thetaStrainA = 0.5 * toDeg(Math.atan2(gammaXY, epsX - epsY));
  const thetaStrainB = thetaStrainA + 90;
  const [rawSP1, rawSP2] =
    strainAt(thetaStrainA) >= strainAt(thetaStrainB)
      ? [thetaStrainA, thetaStrainB]
      : [thetaStrainB, thetaStrainA];

  const thetaPrincipal1Deg = normalizeAngleDeg(rawSP1);
  const thetaPrincipal2Deg = normalizeAngleDeg(rawSP2);
  const thetaPrincipalDeg = thetaPrincipal1Deg;

  // Convert microstrain (με) to dimensionless strain before Hooke's law
  const scale = 1e-6;
  const ex = epsX * scale;
  const ey = epsY * scale;
  const gxy = gammaXY * scale;
  const e1 = eps1 * scale;
  const e2 = eps2 * scale;

  const denom = 1 - nu * nu;
  const sigmaX = (eMPa / denom) * (ex + nu * ey);
  const sigmaY = (eMPa / denom) * (ey + nu * ex);
  const tauXY = (eMPa / (2 * (1 + nu))) * gxy;

  const sigma1 = (eMPa / denom) * (e1 + nu * e2);
  const sigma2 = (eMPa / denom) * (e2 + nu * e1);

  return {
    eps1,
    eps2,
    gammaMax,
    thetaPrincipalDeg,
    thetaPrincipal1Deg,
    thetaPrincipal2Deg,
    sigmaX,
    sigmaY,
    tauXY,
    sigma1,
    sigma2,
  };
}