import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";

export class MeasurementRepository {
  private repo: Repository<MeasurementDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(MeasurementDAO);
  }

//network-level

  async getNetworkMeasurements(): Promise<MeasurementDAO[]> {

  }

  async getNetworkStats(username: string): Promise<UserDAO> {
  }

  async getNetworkOutliers(): Promise<UserDAO> {
  }

//sensor-level

  async storeSensorMeasurements(): Promise<void> {
   
  }
  async getSensorMeasurements(): Promise<void> {
    
  }
  async getSensorStats(): Promise<void> {
   
  }
  async getSensorOutliers(username: string): Promise<void> {
   
  }
}
