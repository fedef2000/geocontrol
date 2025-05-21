import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { Measurement as MeasurementDTO } from "@dto/Measurement"
import { SensorDAO } from "@models/dao/SensorDAO";

export class MeasurementRepository {
  private repo: Repository<MeasurementDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(MeasurementDAO);
  }


  /* Network-level */
  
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
    sensor: SensorDAO
  ): Promise<MeasurementDAO[]> {

    return (await this.repo.find({ where: { sensor } }));
  }
}
