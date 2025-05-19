import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { InvalidInputDataError } from "@models/errors/InvalidInputDataError";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import {
  mapMeasurementDAOToDTO,
  mapMeasurementsToOutliers,
  mapMeasurementsToStats,
} from "@services/mapperService";
import { computeStats, flagOutliers } from "@services/statsService";
import { parseISODateParamToUTC } from "@utils";

export async function storeSensorMeasurements(
  Measurements: MeasurementsDTO
): Promise<void> {
  const measurementRepo = new MeasurementRepository();
  await measurementRepo.storeSensorMeasurements(
    Measurements.sensorMacAddress,
    Measurements.measurements
  );
}

export async function getSensorMeasurements(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  startDate?: string,
  endDate?: string
): Promise<MeasurementsDTO> {
  const measurementRepo = new MeasurementRepository();

  // TODO: perform checks on topology correctness

  const startDateUTC: Date = parseISODateParamToUTC(startDate);
  const endDateUTC: Date = parseISODateParamToUTC(endDate);
  if (startDate && !startDateUTC)
    throw new InvalidInputDataError(
      "request/query/startDate must match format 'date-time'"
    );

  if (endDate && !endDateUTC)
    throw new InvalidInputDataError(
      "request/query/endDate must match format 'date-time'"
    );

  const rawMeasurements = {
    sensorMacAddress: sensorMac,
    measurements: (
      await measurementRepo.getSensorMeasurements(
        sensorMac,
        startDate ? startDateUTC : undefined,
        endDate ? endDateUTC : undefined
      )
    ).map(mapMeasurementDAOToDTO),
  };

  const measurements = {
    sensorMacAddress: rawMeasurements.sensorMacAddress,
    stats: computeStats(
      rawMeasurements,
      startDate ? startDate : undefined,
      endDate ? endDate : undefined
    ),
    measurements: rawMeasurements.measurements,
  };

  return flagOutliers(measurements);
}

export async function getSensorStats(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  startDate?: string,
  endDate?: string
): Promise<MeasurementsDTO> {
  const measurements = await getSensorMeasurements(
    networkCode,
    gatewayMac,
    sensorMac,
    startDate ? startDate : undefined,
    endDate ? endDate : undefined
  );
  return mapMeasurementsToStats(measurements);
}

export async function getSensorOutliers(
  networkCode: string,
  gatewayMac: string,
  sensorMac: string,
  startDate?: string,
  endDate?: string
): Promise<MeasurementsDTO> {
  const measurements = await getSensorMeasurements(
    networkCode,
    gatewayMac,
    sensorMac,
    startDate ? startDate : undefined,
    endDate ? endDate : undefined
  );
  return mapMeasurementsToOutliers(measurements);
}

export async function getNetworkMeasurements(): Promise<MeasurementsDTO[]> {
  const measurementRepo = new MeasurementRepository();

  // Steps

  // 1. Check network existence
  // 2. If sensorMacs is defined, use it to build the where object
  //    (what happens if an invalid string is passed?)
  // 3. Query NetworkRepo and get all sensor belonging to it, filter it and return sensorMacArray
  // 4. Query MeasurementRepo and get all sensor where sensorMac in sensorMacArray
  // To achieve step 4., use "In" from TypeORM:
  //  where: {
  //   sensorMacAddress: In(sensorMacArray)
  // }

  // measurementRepo.getNetworkMeasurements();

  return undefined;
}

export async function getNetworkStats(): Promise<MeasurementsDTO[]> {
  const measurementRepo = new MeasurementRepository();

  // Steps

  // 1. Map each measurements of measurementsArray to its stats
  return undefined;
}

export async function getNetworkOutliers(): Promise<MeasurementsDTO[]> {
  const measurementRepo = new MeasurementRepository();

  // Steps

  // 1. Map each measurements of measurementsArray to its outliers
  return undefined;
}
