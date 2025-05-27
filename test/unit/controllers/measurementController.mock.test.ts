import * as measurementController from "@controllers/measurementController";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { Measurement as MeasurementDTO } from "@models/dto/Measurement";
import { Measurements as MeasurementsDTO } from "@models/dto/Measurements";
import {
    storeSensorMeasurements,
    getSensorMeasurements,
    getSensorStats,
    getSensorOutliers,
    getNetworkMeasurements,
    getNetworkStats,
    getNetworkOutliers
} from "@controllers/measurementController";
import * as mapperService from '@services/mapperService';
import * as statsService from '@services/statsService';
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { Stats } from "@models/dto/Stats";
import * as utils from '@utils';
import { InvalidInputDataError } from "@models/errors/InvalidInputDataError";

jest.mock('@repositories/NetworkRepository');
jest.mock('@repositories/GatewayRepository');
jest.mock('@repositories/SensorRepository');
jest.mock('@repositories/MeasurementRepository');
jest.mock('@services/mapperService');
jest.mock('@services/statsService');
jest.mock('@utils');


const networkRepoMock = {
    getNetworkByCode: jest.fn(),
};
(NetworkRepository as jest.Mock).mockImplementation(() => networkRepoMock);

const gatewayRepoMock = {
    getGatewayByMacAddress: jest.fn(),
};
(GatewayRepository as jest.Mock).mockImplementation(() => gatewayRepoMock);

const sensorRepoMock = {
    getSensorByMacAddress: jest.fn(),
};
(SensorRepository as jest.Mock).mockImplementation(() => sensorRepoMock);

const measurementRepoMock = {
    storeSensorMeasurements: jest.fn(),
    getSensorMeasurements: jest.fn(),
};
(MeasurementRepository as jest.Mock).mockImplementation(() => measurementRepoMock);

describe("measurementController: mocked repository", () => {
    const network = new NetworkDAO();
    network.code = "NetCode1";
    network.name = "Network One";
    network.description = "Description of NetCode1";
    network.gateways = [];
    const gateway = new GatewayDAO();
    gateway.macAddress = "AA:BB:CC:DD:EE:FF";
    gateway.name = "GatewayABCDEF";
    gateway.description = "DescriptionABCDEF";
    gateway.network = network;
    gateway.sensors = [];
    const sensor = new SensorDAO();
    sensor.macAddress = "11:22:33:44:55:66";
    sensor.name = "Sensor123456";
    sensor.description = "Description123456";
    sensor.variable = "temperature";
    sensor.unit = "K";
    sensor.gateway = gateway;
    sensor.measurements = [];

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
    const measurementsDAO = [m1, m2, m3]

    const m1DTO: MeasurementDTO = {
        createdAt: new Date("2025-02-18T17:00:00+01:00"),
        value: 280,
        isOutlier: false
    }
    const m2DTO: MeasurementDTO = {
        createdAt: new Date("2025-02-18T17:10:00+01:00"),
        value: 290.5,
        isOutlier: false
    }
    const m3DTO: MeasurementDTO = {
        createdAt: new Date("2025-02-18T17:20:00+01:00"),
        value: 310.5,
        isOutlier: false
    }
    const measurementsDTO: MeasurementsDTO = {
        measurements: [m1DTO, m2DTO, m3DTO],
        sensorMacAddress: "11:22:33:44:55:66"
    };
    const stats: Stats = {
        mean: 293.6667,
        variance: 160.0556,
        lowerThreshold: 281.0187,
        upperThreshold: 306.3147
    }

    const flaggedResult: MeasurementsDTO = {
        measurements: [m1DTO, m2DTO, {
            createdAt: m3.createdAt,
            value: m3.value,
            isOutlier: true
        }],
        stats: stats,
        sensorMacAddress: "11:22:33:44:55:66"
    }
    const statsResult: MeasurementsDTO = {
        stats: stats,
        sensorMacAddress: "11:22:33:44:55:66"
    }
    const outliersResult: MeasurementsDTO = {
        stats: stats,
        sensorMacAddress: "11:22:33:44:55:66",
        measurements: [{
            createdAt: m3.createdAt,
            value: m3.value,
            isOutlier: true
        }]
    }

    it('should store measurements', async () => {
        networkRepoMock.getNetworkByCode.mockResolvedValue(network);
        gatewayRepoMock.getGatewayByMacAddress.mockResolvedValue(gateway);
        sensorRepoMock.getSensorByMacAddress.mockResolvedValue(sensor);

        await storeSensorMeasurements(measurementsDTO, "NetCode1", "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66");

        expect(networkRepoMock.getNetworkByCode).toHaveBeenCalledWith('NETCODE1');
        expect(gatewayRepoMock.getGatewayByMacAddress).toHaveBeenCalledWith(network, "AA:BB:CC:DD:EE:FF");
        expect(sensorRepoMock.getSensorByMacAddress).toHaveBeenCalledWith(gateway, "11:22:33:44:55:66");
        expect(measurementRepoMock.storeSensorMeasurements).toHaveBeenCalledWith(
            sensor,
            measurementsDTO.measurements
        );
    });

    it("retrieves measurements from a sensor", async () => {
        networkRepoMock.getNetworkByCode.mockResolvedValue(network);
        gatewayRepoMock.getGatewayByMacAddress.mockResolvedValue(gateway);
        sensorRepoMock.getSensorByMacAddress.mockResolvedValue(sensor);
        measurementRepoMock.getSensorMeasurements.mockResolvedValue(measurementsDAO);

        (mapperService.mapMeasurementDAOToDTO as jest.Mock).mockReturnValue(measurementsDTO);
        (statsService.computeStats as jest.Mock).mockReturnValue(stats);
        (statsService.flagOutliers as jest.Mock).mockReturnValue(flaggedResult);
        (utils.parseISODateParamToUTC as jest.Mock).mockImplementation((d) => new Date(d));

        const result = await getSensorMeasurements("NetCode1", "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66");

        expect(result).toEqual(flaggedResult);
        expect(statsService.computeStats).toHaveBeenCalled();
        expect(statsService.flagOutliers).toHaveBeenCalled();
    });

    it("retrieves measurements from a sensor: throws InvalidInputDataError", async () => {
        networkRepoMock.getNetworkByCode.mockResolvedValue(network);
        gatewayRepoMock.getGatewayByMacAddress.mockResolvedValue(gateway);
        sensorRepoMock.getSensorByMacAddress.mockResolvedValue(sensor);
        (utils.parseISODateParamToUTC as jest.Mock).mockReturnValue(undefined);

        await expect(getSensorMeasurements("NetCode1", "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66", "invalidStartDate")).rejects.toThrow(InvalidInputDataError);
    });

    it("retrieves statistics from a sensor", async () => {
        networkRepoMock.getNetworkByCode.mockResolvedValue(network);
        gatewayRepoMock.getGatewayByMacAddress.mockResolvedValue(gateway);
        sensorRepoMock.getSensorByMacAddress.mockResolvedValue(sensor);
        measurementRepoMock.getSensorMeasurements.mockResolvedValue(measurementsDAO);

        (mapperService.mapMeasurementDAOToDTO as jest.Mock).mockReturnValue(measurementsDTO);
        (statsService.computeStats as jest.Mock).mockReturnValue(stats);
        (statsService.flagOutliers as jest.Mock).mockReturnValue(flaggedResult);
        (mapperService.mapMeasurementsToStats as jest.Mock).mockReturnValue(statsResult);
        (utils.parseISODateParamToUTC as jest.Mock).mockImplementation((d) => new Date(d));

        const result = await getSensorStats("NetCode1", "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66");

        expect(result).toEqual(statsResult);
        expect(statsService.computeStats).toHaveBeenCalled();
        expect(statsService.flagOutliers).toHaveBeenCalled();
        expect(mapperService.mapMeasurementsToStats).toHaveBeenCalled();
    });

    it("retrieves outliers from a sensor", async () => {
        networkRepoMock.getNetworkByCode.mockResolvedValue(network);
        gatewayRepoMock.getGatewayByMacAddress.mockResolvedValue(gateway);
        sensorRepoMock.getSensorByMacAddress.mockResolvedValue(sensor);
        measurementRepoMock.getSensorMeasurements.mockResolvedValue(measurementsDAO);

        (mapperService.mapMeasurementDAOToDTO as jest.Mock).mockReturnValue(measurementsDTO);
        (statsService.computeStats as jest.Mock).mockReturnValue(stats);
        (statsService.flagOutliers as jest.Mock).mockReturnValue(flaggedResult);
        (mapperService.mapMeasurementsToOutliers as jest.Mock).mockReturnValue(outliersResult);
        (utils.parseISODateParamToUTC as jest.Mock).mockImplementation((d) => new Date(d));

        const result = await getSensorOutliers("NetCode1", "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66");

        expect(result).toEqual(outliersResult);
        expect(statsService.computeStats).toHaveBeenCalled();
        expect(statsService.flagOutliers).toHaveBeenCalled();
        expect(mapperService.mapMeasurementsToOutliers).toHaveBeenCalled();
    });

    it("retrieves measurements from a network", async () => { });

    it("retrieves statistics from a network", async () => { });

    it("retrieves outliers from a network", async () => { });
})