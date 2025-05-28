import * as networkController from "@controllers/networkController";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkRepository } from "@repositories/NetworkRepository";

jest.mock("@repositories/NetworkRepository");

describe("NetworkController integration", () => {

  it("getAllNetworks: mapperService integration", async () => {
    const fakeNetworkDAOs: NetworkDAO[] = [
      {
        code: "NET01",
        name: "Alpine Network",
        description: "Mountain monitoring network",
        gateways: [
          {
            macAddress: "AA:BB:CC:DD:EE:FF",
            name: "Gateway 1",
            description: "Mountain gateway",
            sensors: [
              {
                macAddress: "11:22:33:44:55:66",
                name: "Temp Sensor",
                description: "Temperature sensor",
                variable: "temperature",
                unit: "°C",
                gateway: {} as GatewayDAO, 
                measurements: []           
              }
            ],
            network: {} as NetworkDAO  
          }
        ]
      }
    ];

    const expectedDTO = {
      code: fakeNetworkDAOs[0].code,
      name: fakeNetworkDAOs[0].name,
      description: fakeNetworkDAOs[0].description,
      gateways: [
        {
          macAddress: fakeNetworkDAOs[0].gateways[0].macAddress,
          name: fakeNetworkDAOs[0].gateways[0].name,
          description: fakeNetworkDAOs[0].gateways[0].description,
          sensors: [
            {
              macAddress: fakeNetworkDAOs[0].gateways[0].sensors[0].macAddress,
              name: fakeNetworkDAOs[0].gateways[0].sensors[0].name,
              description: fakeNetworkDAOs[0].gateways[0].sensors[0].description,
              variable: fakeNetworkDAOs[0].gateways[0].sensors[0].variable,
              unit: fakeNetworkDAOs[0].gateways[0].sensors[0].unit
            }
          ]
        }
      ]
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getAllNetworks: jest.fn().mockResolvedValue(fakeNetworkDAOs)
    }));

    const result = await networkController.getAllNetworks();


    expect(result[0]).toEqual(expectedDTO);
    

    expect(result[0].gateways[0].sensors[0]).not.toHaveProperty('gateway');
    expect(result[0].gateways[0].sensors[0]).not.toHaveProperty('measurements');
    expect(result[0].gateways[0]).not.toHaveProperty('network');
  });

  it("getNetworkByCode: mapperService integration", async () => {
    const fakeNetworkDAO: NetworkDAO = {
      code: "testnetwork",
      name: "Test Network",
      description: "Test description",
      gateways: []
    };

    const expectedDTO = {
      code: fakeNetworkDAO.code,
      name: fakeNetworkDAO.name,
      description: fakeNetworkDAO.description,
      //gateways: fakeNetworkDAO.gateways
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(fakeNetworkDAO)
    }));

    const result = await networkController.getNetworkByCode("testnetwork");


    expect(result).toEqual(expectedDTO);
    

    expect(result).toHaveProperty('code');
    expect(result).toHaveProperty('name');
    expect(result).toHaveProperty('description');
    //expect(result).toHaveProperty('gateways');
  });

});