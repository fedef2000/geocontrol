import { DataSource } from "typeorm";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { AppDataSource } from "@database";
import {closeTestDataSource, initializeTestDataSource, TestDataSource} from "@test/setup/test-datasource";
import {NetworkRepository} from "@repositories/NetworkRepository";
import {GatewayRepository} from "@repositories/GatewayRepository";

describe("MeasurementRepository: real DB", () => {
  let dataSource: DataSource;
  let network: NetworkDAO;
  let gateway: GatewayDAO;
  let sensor: SensorDAO;
  let measurementRepo: MeasurementRepository;
  let networkRepo: NetworkRepository;
  let gatewayRepo: GatewayRepository;

  beforeAll(async () => {
    await initializeTestDataSource();
    dataSource = AppDataSource;
    // Create and save entities for testing
    network = new NetworkDAO();
    network.code = "NetCode1";
    network.name = "Network One";
    network.description = "Description of NetCode1";
    await dataSource.getRepository(NetworkDAO).save(network);

    gateway = new GatewayDAO();
    gateway.macAddress = "AA:BB:CC:DD:EE:FF";
    gateway.name = "GatewayABCDEF";
    gateway.description = "DescriptionABCDEF";
    gateway.network = network;
    await dataSource.manager.save(gateway);

    sensor = new SensorDAO();
    sensor.macAddress = "11:22:33:44:55:66";
    sensor.name = "Sensor123456";
    sensor.description = "Description123456";
    sensor.variable = "temperature";
    sensor.unit = "K";
    sensor.gateway = gateway;
    await dataSource.manager.save(sensor);

    measurementRepo = new MeasurementRepository();
  });

  afterAll(async () => {
    await closeTestDataSource();
  });

  it("stores measurements from an array", async () => {
    const m1 = new MeasurementDAO();
    m1.createdAt = new Date("2025-02-18T17:00:00+01:00");
    m1.value = 280;
    m1.sensor = sensor;

    const m2 = new MeasurementDAO();
    m2.createdAt = new Date("2025-02-18T17:10:00+01:00");
    m2.value = 290.5;
    m2.sensor = sensor;

    const m3 = new MeasurementDAO();
    m3.createdAt = new Date("2025-02-18T17:20:00+01:00");
    m3.value = 310.5;
    m3.sensor = sensor;

    const measurements = [m1, m2, m3];

    // Store measurements using the repo
    await measurementRepo.storeSensorMeasurements(sensor, measurements);

    // Reload measurements from DB to ensure instances with relations
    const savedMeasurements = await dataSource.getRepository(MeasurementDAO).find({
      where: { sensor: { macAddress: sensor.macAddress } },
      relations: ["sensor"],
      order: { createdAt: "ASC" },
    });

    expect(savedMeasurements).toHaveLength(3);
    for (const measurement of savedMeasurements) {
      expect(measurement).toBeInstanceOf(MeasurementDAO);
      expect(measurement.sensor).toBeDefined();
      expect(measurement.sensor.macAddress).toBe(sensor.macAddress);
    }
    expect(savedMeasurements.map(m => m.value)).toEqual([280, 290.5, 310.5]);
  });

  it("retrieves measurements from a sensor", async () => {
    const result = await measurementRepo.getSensorMeasurements(sensor);

    // Ensure sensor relation is loaded for all results
    const repo = dataSource.getRepository(MeasurementDAO);
    for (let i = 0; i < result.length; i++) {
      if (!result[i].sensor || !result[i].sensor.macAddress) {
        result[i] = await repo.findOneOrFail({
          where: { id: result[i].id },
          relations: ["sensor"],
        });
      }
    }

    expect(result.length).toBe(3);
    expect(result.map(m => m.value)).toEqual([280, 290.5, 310.5]);

    const allMatch = result.every(m => m.sensor.macAddress === sensor.macAddress);
    expect(allMatch).toBe(true);
  });

  it("retrieves no measurements for a sensor with none", async () => {
    const newSensor = new SensorDAO();
    newSensor.macAddress = "00:11:22:33:44:55";
    newSensor.name = "EmptySensor";
    newSensor.description = "No measurements sensor";
    newSensor.variable = "humidity";
    newSensor.unit = "%";
    newSensor.gateway = gateway;
    await dataSource.manager.save(newSensor);

    const result = await measurementRepo.getSensorMeasurements(newSensor);
    expect(result.length).toBe(0);
  });
});
