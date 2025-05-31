import { Measurement } from "@dto/Measurement";
import { Measurements } from "@dto/Measurements";
import { Stats } from "@dto/Stats";

export function computeStats(measurements: Measurements, startDate?: string, endDate?: string): Stats {
    const mean: number = average(measurements);
    const sigma_sq: number = variance(measurements);
    const sigma = Math.sqrt(sigma_sq);

    const stats: Stats = {
        mean: mean,
        variance: sigma_sq,
        upperThreshold: mean + 2 * sigma,
        lowerThreshold: mean - 2 * sigma,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined
    };

    return stats;
}

export function flagOutliers(measurements: Measurements): Measurements {
    return {
        sensorMacAddress: measurements.sensorMacAddress,
        stats: measurements.stats,
        measurements: measurements.measurements.map(m => ({ ...m, isOutlier: isOutlier(m, measurements.stats) }))
    };
}

function average(measurements: Measurements): number {
    if (measurements.measurements.length === 0) return 0;

    const sum = measurements.measurements.reduce((acc, curr) => acc + curr.value, 0);
    return sum / measurements.measurements.length;
}

function variance(measurements: Measurements): number {
    if (measurements.measurements.length === 0) return 0;

    const mean = average(measurements);
    const squaredDiffs = measurements.measurements.map(m => Math.pow(m.value - mean, 2));
    return squaredDiffs.reduce((a, b) => a + b, 0) / measurements.measurements.length;
}

function isOutlier(measurement: Measurement, stats: Stats): boolean {
    return measurement.value >= stats.upperThreshold || measurement.value <= stats.lowerThreshold;
}