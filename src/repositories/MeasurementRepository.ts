import { AppDataSource } from "@database";
import { Between, FindOperator, In, LessThan, MoreThan, Repository } from "typeorm";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { error } from "console";
import { Measurement as MeasurementDTO } from "@dto/Measurement"

export class MeasurementRepository {
  private repo: Repository<MeasurementDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(MeasurementDAO);
  }

  /* Network-level */

  async getNetworkMeasurements(
  ): Promise<MeasurementDAO[]> {
      return
  }

  async getNetworkStats(): Promise<MeasurementDAO[]> {
      return
  }


 async getNetworkOutliers(): Promise<MeasurementDAO[]> {
    return
}




  /* Sensor-level */

  // missing error checks on duplicate values
  async storeSensorMeasurements(
    sensorMacAddress: String,
    measurements: MeasurementDTO[]
  ): Promise<MeasurementDAO[]> {
    const storedMeasurements: MeasurementDAO[] = [];

    for (const m of measurements) {
      const stored = await this.createMeasurement(sensorMacAddress, m);
      storedMeasurements.push(stored);
    }
    return storedMeasurements;
  }

  // missing error checks on duplicate values
  async createMeasurement(sensorMacAddress: String, m: MeasurementDTO): Promise<MeasurementDAO> {
    return this.repo.save({
      sensorMacAddress: sensorMacAddress,
      createdAt: m.createdAt,
      value: m.value,
    }
    )
  }

  async getSensorMeasurements(
    sensorMacAddress: string,
    // TODO: change to correct type
    startDate?: Date,
    endDate?: Date
  ): Promise<MeasurementDAO[]> {
    let errorMessage: String;
    let where: any = { sensorMacAddress };

    if (startDate && endDate) {
      where.createdAt = Between(startDate, endDate);
      errorMessage = `No measurements by sensor ${sensorMacAddress} created after ${startDate} and before ${endDate}.`;
    } else if (startDate) {
      where.createdAt = MoreThan(startDate);
      errorMessage = `No measurements by sensor ${sensorMacAddress} created after ${startDate}.`;
    } else if (endDate) {
      where.createdAt = LessThan(endDate);
      errorMessage = `No measurements by sensor ${sensorMacAddress} created before ${endDate}.`;
    } else {
      where.createdAt = undefined;
      errorMessage = `No measurements by sensor ${sensorMacAddress}`;
    }

    return (await this.repo.find({ where }));
  }
}
