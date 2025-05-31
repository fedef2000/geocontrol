import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
} from "@test/setup/test-datasource";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";

let netRepo: NetworkRepository;
let gwRepo: GatewayRepository;

beforeAll(async () => {
  await initializeTestDataSource();
  netRepo = new NetworkRepository();
  gwRepo = new GatewayRepository();
}, 30000); // 30 sec timeout for beforeAll hook

afterAll(async () => {
  await closeTestDataSource();
});

describe("GatewayRepository (db)", () => {
  jest.setTimeout(30000); // 30 sec timeout for all tests here

  const networkCode = "NET1";

  it("creates and retrieves a gateway", async () => {
    await netRepo.createNetwork(networkCode, "Network One", "...");

    const created = await gwRepo.createGateway(
      "AA:BB:CC:DD:EE:FF",
      "Gateway One",
      "Description One",
      await netRepo.getNetworkByCode(networkCode)
    );
    expect(created.macAddress).toBe("AA:BB:CC:DD:EE:FF");

    const list = await gwRepo.getAllGateways(
      await netRepo.getNetworkByCode(networkCode)
    );
    expect(list.length).toBeGreaterThan(0);

    const fetched = await gwRepo.getGatewayByMacAddress(
      await netRepo.getNetworkByCode(networkCode),
      "AA:BB:CC:DD:EE:FF"
    );
    expect(fetched.macAddress).toBe("AA:BB:CC:DD:EE:FF");
  });

  it("throws on duplicate create", async () => {
    await expect(
      gwRepo.createGateway(
        "AA:BB:CC:DD:EE:FF",
        "Duplicate Gateway",
        "Description",
        await netRepo.getNetworkByCode(networkCode)
      )
    ).rejects.toThrow(ConflictError);
  });

  it("throws NotFoundError on unknown gateway fetch", async () => {
    await expect(
      gwRepo.getGatewayByMacAddress(
        await netRepo.getNetworkByCode(networkCode),
        "00:00:00:00:00:00"
      )
    ).rejects.toThrow(NotFoundError);
  });

  it("updates and deletes a gateway", async () => {
    const updatedGateway: GatewayDAO = {
      macAddress: "FF:EE:DD:CC:BB:AA",
      name: "Updated Gateway",
      description: "Updated description",
      network: await netRepo.getNetworkByCode(networkCode),
      sensors: [],
    };

    await gwRepo.updateGateway(networkCode, "AA:BB:CC:DD:EE:FF", updatedGateway);

    const updated = await gwRepo.getGatewayByMacAddress(
      await netRepo.getNetworkByCode(networkCode),
      "FF:EE:DD:CC:BB:AA"
    );
    expect(updated.name).toBe("Updated Gateway");

    await gwRepo.deleteGateway(networkCode, "FF:EE:DD:CC:BB:AA");
    await expect(
      gwRepo.getGatewayByMacAddress(
        await netRepo.getNetworkByCode(networkCode),
        "FF:EE:DD:CC:BB:AA"
      )
    ).rejects.toThrow(NotFoundError);
  });
});
