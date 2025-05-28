import { computeStats, flagOutliers } from "@services/statsService";
import { Measurement as MeasurementDTO } from "@models/dto/Measurement";
import { Measurements as MeasurementsDTO } from "@models/dto/Measurements";
import { Stats } from "@models/dto/Stats";
import { copyFile } from "fs";

describe("statsService", () => {
    const m1DTO: MeasurementDTO = {
        createdAt: new Date("2025-02-18T17:00:00+01:00"),
        value: 280,
        isOutlier: false
    }
    const m2DTO: MeasurementDTO = {
        createdAt: new Date("2025-02-18T17:10:00+01:00"),
        value: 290.5,
        isOutlier: false
    }
    const m3DTO: MeasurementDTO = {
        createdAt: new Date("2025-02-18T17:20:00+01:00"),
        value: 310.5,
        isOutlier: false
    }
    const m4DTO: MeasurementDTO = {
        createdAt: new Date("2025-02-18T17:30:00+01:00"),
        value: 750,
        isOutlier: false
    }
    const measurements: MeasurementsDTO = {
        sensorMacAddress: "",
        measurements: [m1DTO, m2DTO, m3DTO, m3DTO, m3DTO, m3DTO, m4DTO]
    }
    const stats: Stats = {
        mean: 366.07143,
        variance: 24696.173,
        lowerThreshold: 51.771,
        upperThreshold: 680.372
    }

    it("compute stats from measurements ", () => {
        const result = computeStats(measurements);
        expect(result.mean).toBeCloseTo(366.07143);
        expect(result.variance).toBeCloseTo(24696.173);
        expect(result.lowerThreshold).toBeCloseTo(51.771);
        expect(result.upperThreshold).toBeCloseTo(680.372);
    });

    it("compute stats from measurements with date range", () => {
        const result = computeStats(measurements, "2025-02-18T17:00:00+01:00", "2025-02-18T17:20:00+01:00");
        expect(result.mean).toBeCloseTo(366.07143);
        expect(result.variance).toBeCloseTo(24696.173);
        expect(result.lowerThreshold).toBeCloseTo(51.771);
        expect(result.upperThreshold).toBeCloseTo(680.372);
        expect(result.startDate);
        expect(result.endDate);
    });

    it("flags outliers", () => {
        const m: MeasurementsDTO = {
            measurements: measurements.measurements,
            stats: computeStats(measurements),
            sensorMacAddress: ""
        }
        const result = flagOutliers(m);
        expect(result.measurements).toContainEqual({
            createdAt: new Date("2025-02-18T17:30:00+01:00"),
            value: 750,
            isOutlier: true
        });
    })
})