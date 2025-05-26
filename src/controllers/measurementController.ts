import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { InvalidInputDataError } from "@models/errors/InvalidInputDataError";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import {
  mapMeasurementDAOToDTO,
  mapMeasurementsToOutliers,
  mapMeasurementsToStats,
} from "@services/mapperService";
import { computeStats, flagOutliers } from "@services/statsService";
import { findOrThrowNotFound, parseISODateParamToUTC } from "@utils";


export async function storeSensorMeasurements(
  Measurements: MeasurementsDTO,
  networkCode: string,
  gatewayMac: string,
  sensorMac: string
): Promise<void> {
  networkCode = networkCode.toUpperCase();
  gatewayMac = gatewayMac.toUpperCase();
  sensorMac = sensorMac.toUpperCase();
  const measurementRepo = new MeasurementRepository();
  const networkRepo = new NetworkRepository();
  const gatewayRepo = new GatewayRepository();
  const sensorRepo = new SensorRepository();

  const network = findOrThrowNotFound(
    [await networkRepo.getNetworkByCode(networkCode)],
    () => true,
    `Network with code '${networkCode}' not found`
  )
  const gateway = findOrThrowNotFound(
    [await gatewayRepo.getGatewayByMacAddress(network, gatewayMac)],
    () => true,
    `Gateway with MAC address '${gatewayMac}' not found`
  )

  const sensor = findOrThrowNotFound(
    [await sensorRepo.getSensorByMacAddress(gateway, sensorMac)],
    () => true,
    `Sensor with MAC '${sensorMac}' not found`
  );
  await measurementRepo.storeSensorMeasurements(
    sensor,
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
  networkCode = networkCode.toUpperCase();
  gatewayMac = gatewayMac.toUpperCase();
  sensorMac = sensorMac.toUpperCase();
  const measurementRepo = new MeasurementRepository();
  const networkRepo = new NetworkRepository();
  const gatewayRepo = new GatewayRepository();
  const sensorRepo = new SensorRepository();

  const network = findOrThrowNotFound(
    [await networkRepo.getNetworkByCode(networkCode)],
    () => true,
    `Network with code '${networkCode}' not found`
  )
  const gateway = findOrThrowNotFound(
    [await gatewayRepo.getGatewayByMacAddress(network, gatewayMac)],
    () => true,
    `Gateway with MAC address '${gatewayMac}' not found`
  )
  const sensor = findOrThrowNotFound(
    [await sensorRepo.getSensorByMacAddress(gateway, sensorMac)],
    () => true,
    `Sensor with MAC address '${sensorMac}' not found`
  )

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
    sensorMacAddress: sensor.macAddress,
    measurements: (
      await measurementRepo.getSensorMeasurements(sensor)
    ).map(mapMeasurementDAOToDTO)
      .filter(m => isWithinDateRange(m, startDateUTC, endDateUTC)),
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
  networkCode = networkCode.toUpperCase();
  gatewayMac = gatewayMac.toUpperCase();
  sensorMac = sensorMac.toUpperCase();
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
  networkCode = networkCode.toUpperCase();
  gatewayMac = gatewayMac.toUpperCase();
  sensorMac = sensorMac.toUpperCase();
  const measurements = await getSensorMeasurements(
    networkCode,
    gatewayMac,
    sensorMac,
    startDate ? startDate : undefined,
    endDate ? endDate : undefined
  );
  return mapMeasurementsToOutliers(measurements);
}

export async function getNetworkMeasurements(
  networkCode: string,
  sensorMacArray?: string[],
  startDate?: string,
  endDate?: string
): Promise<MeasurementsDTO[]> {
  networkCode = networkCode.toUpperCase();
  return getNetworkFunction(getSensorMeasurements, networkCode, sensorMacArray, startDate, endDate);

  // // 4. get measurement
  // const measurements = await measurementRepo.getNetworkMeasurements(
  //   sensors,
  //   startDateUTC,
  //   endDateUTC
  // );

  // // 5. group by sensormac
  // const measurementsBySensor = new Map<string, MeasurementDAO[]>();

  // measurements.forEach(measurement => {
  //   const sensorMac = measurement.sensorMacAddress.toString();
  //   if (!measurementsBySensor.has(sensorMac)) {
  //     measurementsBySensor.set(sensorMac, []);
  //   }
  //   measurementsBySensor.get(sensorMac).push(measurement);
  // });

  // // 6. MeasurementsDTO for each sensors
  // const result: MeasurementsDTO[] = [];

  // for (const [sensorMac, sensorMeasurements] of measurementsBySensor.entries()) {
  //   const rawMeasurements = {
  //     sensorMacAddress: sensorMac,
  //     measurements: sensorMeasurements.map(mapMeasurementDAOToDTO)
  //   };

  //   const measurementsDTO = {
  //     sensorMacAddress: sensorMac,
  //     stats: computeStats(
  //       rawMeasurements,
  //       startDate,
  //       endDate
  //     ),
  //     measurements: rawMeasurements.measurements
  //   };

  //   result.push(flagOutliers(measurementsDTO));
  // }

  // return result;
}

export async function getNetworkStats(
  networkCode: string,
  sensorMacArray?: string[],
  startDate?: string,
  endDate?: string
): Promise<MeasurementsDTO[]> {
  networkCode = networkCode.toUpperCase();

  const measurementRepo = new MeasurementRepository();

  // Steps
  // 1. Map each measurements of measurementsArray to its stats
  return getNetworkFunction(getSensorStats, networkCode, sensorMacArray, startDate, endDate);
}

export async function getNetworkOutliers(
  networkCode: string,
  sensorMacArray?: string[],
  startDate?: string,
  endDate?: string
): Promise<MeasurementsDTO[]> {
  networkCode = networkCode.toUpperCase();

  const measurementRepo = new MeasurementRepository();

  // Steps
  // 1. Map each measurements of measurementsArray to its outliers
  return getNetworkFunction(getSensorOutliers, networkCode, sensorMacArray, startDate, endDate);
}

async function getNetworkFunction(
  getterFunction,
  networkCode: string,
  sensorMacArray?: string[],
  startDate?: string,
  endDate?: string,
): Promise<MeasurementsDTO[]> {
  networkCode = networkCode.toUpperCase();

  const measurementRepo = new MeasurementRepository();
  const networkRepo = new NetworkRepository();

  // 1. check Network existence
  const network = findOrThrowNotFound([
    await networkRepo.getNetworkByCode(networkCode)],
    () => true,
    `Network with code '${networkCode}' not found`
  );

  // 2. date format
  const startDateUTC: Date = parseISODateParamToUTC(startDate);
  const endDateUTC: Date = parseISODateParamToUTC(endDate);

  if (startDate && !startDateUTC) {
    throw new InvalidInputDataError(
      "request/query/startDate must match format 'date-time'"
    );
  }

  if (endDate && !endDateUTC) {
    throw new InvalidInputDataError(
      "request/query/endDate must match format 'date-time'"
    );
  }

  // 3. get all sensors and eventually filter them
  // const sensors = network.gateways?.flatMap(gateway => gateway.sensors?.map(sensor => sensor.macAddress) ?? []);
  // const sensors = network.gateways?.flatMap(gateway => gateway.sensors ?? []);
  const sensors = network.gateways?.flatMap(gateway =>
    (gateway.sensors ?? []).map(sensor => {
      sensor.gateway = gateway;
      return sensor;
    })
  ) ?? [];

  const filteredSensors = sensorMacArray.length === 0
    ? sensors
    : sensors.filter(sensor => sensorMacArray.includes(sensor.macAddress));

  // Naive implementation: for each sensor, call getSensorMeasurements();
  // ask prof if efficiency is enough

  const measurementsArray = await Promise.all(
    filteredSensors.map(sensor => getterFunction(
      network.code,
      sensor.gateway.macAddress,
      sensor.macAddress,
      startDate,
      endDate))
  );

  return measurementsArray;
}


function isWithinDateRange(measurement: MeasurementDTO, startDate?: Date, endDate?: Date) {
  if (!measurement.createdAt) return false;

  if (startDate && measurement.createdAt < startDate) return false;
  if (endDate && measurement.createdAt > endDate) return false;

  return true;
}