import getLatitude from './getLatitude';
import getLongitude from './getLongitude';
import toRad from './toRad';
import roundToAccuracy from './roundToAccuracy';
import { earthRadius } from './constants';
import { GeolibInputCoordinates } from './types';

// Haversine of an angle: hav(θ) = sin²(θ/2)
const haversine = (theta: number) => Math.sin(theta / 2) ** 2;

// Recovers the angle from its haversine: θ = 2·asin(√h)
// Rounding errors can push h slightly above 1 for antipodal points,
// which would make Math.asin return NaN
const inverseHaversine = (h: number) =>
    2 * Math.asin(Math.sqrt(Math.min(1, h)));

/**
 * Great-circle distance between two points in meters,
 * using the haversine formula:
 *
 *   hav(θ) = hav(Δφ) + cos(φ1) · cos(φ2) · hav(Δλ)
 *   d = R · θ
 *
 * where:
 *   φ (phi)    = latitude
 *   λ (lambda) = longitude
 *   Δ (delta)  = difference between the two points
 *   θ (theta)  = angle between the two points, seen from the Earth's center
 *   R          = radius of the Earth
 *   d          = distance along the Earth's surface
 *
 * The result is rounded to the nearest multiple of `accuracy` (default: 1 meter).
 */
const getDistance = (
    from: GeolibInputCoordinates,
    to: GeolibInputCoordinates,
    accuracy: number = 1
) => {
    const phi1 = toRad(getLatitude(from));
    const phi2 = toRad(getLatitude(to));
    const deltaPhi = phi2 - phi1;
    const deltaLambda = toRad(getLongitude(to) - getLongitude(from));

    const h =
        haversine(deltaPhi) +
        Math.cos(phi1) * Math.cos(phi2) * haversine(deltaLambda);

    const theta = inverseHaversine(h);

    return roundToAccuracy(earthRadius * theta, accuracy);
};

export default getDistance;
