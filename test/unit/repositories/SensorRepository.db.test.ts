import { SensorRepository } from "@repositories/SensorRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
} from "@test/setup/test-datasource";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { SensorDAO } from "@dao/SensorDAO";

let netRepo: NetworkRepository;
let gwRepo: GatewayRepository;
let sensorRepo: SensorRepository;

beforeAll(async () => {
  await initializeTestDataSource();
  netRepo = new NetworkRepository();
  gwRepo = new GatewayRepository();
  sensorRepo = new SensorRepository();
}, 30000);

afterAll(async () => {
  await closeTestDataSource();
});

describe("SensorRepository (db)", () => {
  const networkCode = "NET1";
  const gatewayMac = "AA:BB:CC:DD:EE:FF";
  const sensorMac = "11:22:33:44:55:66";

  beforeAll(async () => {
    await netRepo.createNetwork(networkCode, "Network One", "...");
    const network = await netRepo.getNetworkByCode(networkCode);
    await gwRepo.createGateway(gatewayMac, "Gateway One", "Desc", network);
  });

  it("creates and retrieves a sensor", async () => {
    const network = await netRepo.getNetworkByCode(networkCode);
    const gateway = await gwRepo.getGatewayByMacAddress(network, gatewayMac);

    const created = await sensorRepo.createSensor(
      sensorMac,
      "Sensor One",
      "Temp sensor",
      "temperature",
      "Celsius",
      gateway
    );
    expect(created.macAddress).toBe(sensorMac);

    const allSensors = await sensorRepo.getAllSensors(gateway);
    expect(allSensors.length).toBeGreaterThan(0);

    const fetched = await sensorRepo.getSensorByMacAddress(gateway, sensorMac);
    expect(fetched.macAddress).toBe(sensorMac);
  });

  it("throws ConflictError on duplicate sensor", async () => {
    const network = await netRepo.getNetworkByCode(networkCode);
    const gateway = await gwRepo.getGatewayByMacAddress(network, gatewayMac);

    await expect(
      sensorRepo.createSensor(
        sensorMac,
        "Duplicate Sensor",
        "Desc",
        "humidity",
        "Percent",
        gateway
      )
    ).rejects.toThrow(ConflictError);
  });

  it("throws NotFoundError on missing sensor fetch", async () => {
    const network = await netRepo.getNetworkByCode(networkCode);
    const gateway = await gwRepo.getGatewayByMacAddress(network, gatewayMac);

    await expect(
      sensorRepo.getSensorByMacAddress(gateway, "00:00:00:00:00:00")
    ).rejects.toThrow(NotFoundError);
  });

  it("updates and deletes a sensor", async () => {
    const updatedSensor: SensorDAO = {
      macAddress: "66:55:44:33:22:11",
      name: "Updated Sensor",
      description: "Updated description",
      variable: "pressure",
      unit: "Pascal",
      gateway: await gwRepo.getGatewayByMacAddress(
        await netRepo.getNetworkByCode(networkCode),
        gatewayMac
      ),
      measurements: [],
    };

    await sensorRepo.updateSensor(networkCode, gatewayMac, sensorMac, updatedSensor);

    const fetched = await sensorRepo.getSensorByMacAddress(
      await gwRepo.getGatewayByMacAddress(
        await netRepo.getNetworkByCode(networkCode),
        gatewayMac
      ),
      updatedSensor.macAddress
    );
    expect(fetched.name).toBe("Updated Sensor");

    await sensorRepo.deleteSensor(updatedSensor.macAddress);

    await expect(
      sensorRepo.getSensorByMacAddress(
        await gwRepo.getGatewayByMacAddress(
          await netRepo.getNetworkByCode(networkCode),
          gatewayMac
        ),
        updatedSensor.macAddress
      )
    ).rejects.toThrow(NotFoundError);
  });
});
