import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { mapMeasurementDAOToDTO } from "@services/mapperService";
import { computeStats, flagOutliers } from "@services/statsService";

export async function storeSensorMeasurements(Measurements: MeasurementsDTO): Promise<void> {
    const measurementRepo = new MeasurementRepository();
    await measurementRepo.storeSensorMeasurements(Measurements.sensorMacAddress, Measurements.measurements);
}

export async function getSensorMeasurements(
    networkCode: string, 
    gatewayMac: string, 
    sensorMac: string,
    // TODO: change to correct type 
    startDate?: string,
    endDate?: string): Promise<MeasurementsDTO> {
    
    const measurementRepo = new MeasurementRepository();

    // TODO: perform checks on topology correctness

    const rawMeasurements = {
        sensorMacAddress: sensorMac,
        measurements: (await measurementRepo.getSensorMeasurements(sensorMac,
            startDate ? startDate : undefined,
            endDate ? endDate : undefined
        )).map(mapMeasurementDAOToDTO)
    };



    return flagOutliers({
        sensorMacAddress: rawMeasurements.sensorMacAddress,
        stats: computeStats(rawMeasurements, startDate ? startDate : undefined, endDate ? endDate : undefined),
        measurements: rawMeasurements.measurements
    });

}

export async function getSensorStats() {
    // const measurementRepo = new MeasurementRepository();
}

export async function getSensorOutliers() {
    // const measurementRepo = new MeasurementRepository();
}

export async function getNetworkMeasurements(): Promise<MeasurementsDTO> {
    // const measurementRepo = new MeasurementRepository();
    return undefined;
}

export async function getNetworkStats() {
    // const measurementRepo = new MeasurementRepository();
}

export async function getNetworkOutliers() {
    // const measurementRepo = new MeasurementRepository();
}