import { AppDataSource } from "@database";
import { Between, FindOperator, In, LessThan, MoreThan, FindOptionsWhere, Repository } from "typeorm";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { error } from "console";
import { Measurement as MeasurementDTO } from "@dto/Measurement"
import { NetworkRepository } from "@repositories/NetworkRepository"
import { GatewayRepository } from "@repositories/GatewayRepository"
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { SensorRepository } from "./SensorRepository";
import { getNetworkOutliers, getNetworkStats, getSensorMeasurements, storeSensorMeasurements } from "@controllers/measurementController";
import { createMeasurementDTO } from "@services/mapperService";
import { computeStats, flagOutliers } from "@services/statsService";
import { mapMeasurementsToStats, mapMeasurementsToOutliers } from "@services/mapperService";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { Stats } from "@dto/Stats";
import { SensorDAO } from "@models/dao/SensorDAO";

export class MeasurementRepository {
  private repo: Repository<MeasurementDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(MeasurementDAO);
  }


  /* Network-level */

  // async getNetworkMeasurements(
  //   sensors: SensorDAO[],
  //   startDate?: Date,
  //   endDate?: Date
  // ): Promise<MeasurementDAO[]> {
  //   const networkRepo = new NetworkRepository();
  //   const gatewayRepo = new GatewayRepository();
  //   const sensorRepo = new SensorRepository();


  //   let sensorMacArray: string[] = [];

  //   if (sensorMacAddresses && sensorMacAddresses.length > 0) {
  //     sensorMacArray = sensorMacAddresses;
  //   } else {
  //     const gateways = await gatewayRepo.getAllGateways(network);
  //     for (const gateway of gateways) {
  //       const sensors = await sensorRepo.getAllSensors(gateway);
  //       for (const sensor of sensors) {
  //         sensorMacArray.push(sensor.macAddress);
  //       }
  //     }
  //   }

  //   if (sensorMacArray.length === 0) {
  //     return [];
  //   }

  //   const results: MeasurementDAO[] = [];

  //   for (const sensorMac of sensorMacArray) {
  //     let sensorFound = false;
  //     let gatewayMac = '';

  //     for (const gateway of network.gateways) {
  //       if (gateway.sensors.some(s => s.macAddress === sensorMac)) {
  //         sensorFound = true;
  //         gatewayMac = gateway.macAddress;
  //         break;
  //       }
  //     }

  //     if (!sensorFound) continue;

  //     try {
  //       const measurements = await this.getSensorMeasurements(
  //         sensorMac,
  //         startDate,
  //         endDate
  //       );
  //       if (measurements && measurements.length > 0) {
  //         results.push(...measurements);
  //       }
  //     } catch (error) {
  //       console.error(`Error getting measurements for sensor ${sensorMac}:`, error);
  //     }
  //   }

  //   return results;
  // }


  // async getNetworkStats(
  //   network: NetworkDAO,
  //   sensorMacAddresses?: string[],
  //   startDate?: Date,
  //   endDate?: Date
  // ): Promise<MeasurementDAO[]> {
  //   return await this.getNetworkMeasurements(
  //     network,
  //     sensorMacAddresses,
  //     startDate,
  //     endDate
  //   );
  // }

  // async getNetworkOutliers(
  //   network: NetworkDAO,
  //   sensorMacAddresses?: string[],
  //   startDate?: Date,
  //   endDate?: Date
  // ): Promise<MeasurementDAO[]> {
  //   return await this.getNetworkMeasurements(
  //     network,
  //     sensorMacAddresses,
  //     startDate,
  //     endDate
  //   );
  // }


  /* Sensor-level */

  async storeSensorMeasurements(
    sensor: SensorDAO,
    measurements: MeasurementDTO[]
  ): Promise<MeasurementDAO[]> {
    const storedMeasurements: MeasurementDAO[] = [];

    for (const m of measurements) {
      const stored = await this.createMeasurement(sensor, m);
      storedMeasurements.push(stored);
    }
    return storedMeasurements;
  }

  async createMeasurement(sensor: SensorDAO, m: MeasurementDTO): Promise<MeasurementDAO> {
    return this.repo.save({
      sensor: sensor,
      createdAt: m.createdAt,
      value: m.value,
    }
    )
  }

  async getSensorMeasurements(
    sensor: SensorDAO,
    startDate?: Date,
    endDate?: Date
  ): Promise<MeasurementDAO[]> {
    let errorMessage: String;
    let where: FindOptionsWhere<MeasurementDAO> = { sensor };

    if (startDate && endDate) {
      where.createdAt = Between(startDate, endDate);
      errorMessage = `No measurements by sensor ${sensor.macAddress} created after ${startDate} and before ${endDate}.`;
    } else if (startDate) {
      where.createdAt = MoreThan(startDate);
      errorMessage = `No measurements by sensor ${sensor.macAddress} created after ${startDate}.`;
    } else if (endDate) {
      where.createdAt = LessThan(endDate);
      errorMessage = `No measurements by sensor ${sensor.macAddress} created before ${endDate}.`;
    } else {
      errorMessage = `No measurements by sensor ${sensor.macAddress}`;
    }
    // if (errorMessage)
    //   console.log(errorMessage)

    return (await this.repo.find({ where }));
  }
}
