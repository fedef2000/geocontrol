import { Sensor as SensorDTO } from "@dto/Sensor";
import { SensorRepository } from "@repositories/SensorRepository";
import { mapSensorDAOToDTO } from "@services/mapperService";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";

export async function getAllSensors(networkCode: string, gatewayMacAddress: string): Promise<SensorDTO[]> {
    networkCode = networkCode.toUpperCase();
    gatewayMacAddress = gatewayMacAddress.toUpperCase();
    const sensorRepo = new SensorRepository();
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();

    const network = await networkRepo.getNetworkByCode(networkCode);
    const gateway = await gatewayRepo.getGatewayByMacAddress(network, gatewayMacAddress);

    return (await sensorRepo.getAllSensors(gateway)).map(mapSensorDAOToDTO);
}

export async function createSensor(sensor: SensorDTO, networkCode: string, gatewayMacAddress: string): Promise<void> {
    // sensor.macAddress = sensor.macAddress.toUpperCase();
    networkCode = networkCode.toUpperCase();
    gatewayMacAddress = gatewayMacAddress.toUpperCase();

    const sensorRepo = new SensorRepository();
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();

    const network = await networkRepo.getNetworkByCode(networkCode);
    const gateway = await gatewayRepo.getGatewayByMacAddress(network, gatewayMacAddress);

    await sensorRepo.createSensor(sensor.macAddress, sensor.name, sensor.description, sensor.variable, sensor.unit, gateway);
}

export async function getSensorByMacAddress(networkCode: string, gatewayMacAddress: string, sensorMacAddress: string): Promise<SensorDTO> {
    networkCode = networkCode.toUpperCase();
    gatewayMacAddress = gatewayMacAddress.toUpperCase();
    // sensorMacAddress = sensorMacAddress.toUpperCase();

    const sensorRepo = new SensorRepository();
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();

    const network = await networkRepo.getNetworkByCode(networkCode);
    const gateway = await gatewayRepo.getGatewayByMacAddress(network, gatewayMacAddress);
    const sensor = await sensorRepo.getSensorByMacAddress(gateway, sensorMacAddress);

    return mapSensorDAOToDTO(sensor);
}

export async function updateSensor(networkCode: string, gatewayMacAddress: string, sensorMacAddress: string, updatedSensor: SensorDTO): Promise<void> {
    networkCode = networkCode.toUpperCase();
    gatewayMacAddress = gatewayMacAddress.toUpperCase();
    // sensorMacAddress = sensorMacAddress.toUpperCase();
    // updatedSensor.macAddress = updatedSensor.macAddress ? updatedSensor.macAddress.toUpperCase() : sensorMacAddress;

    const sensorRepo = new SensorRepository();

    await sensorRepo.updateSensor(networkCode, gatewayMacAddress, sensorMacAddress, updatedSensor);
}

export async function deleteSensor(networkCode: string, gatewayMacAddress: string, sensorMacAddress: string): Promise<void> {
    networkCode = networkCode.toUpperCase();
    gatewayMacAddress = gatewayMacAddress.toUpperCase();
    // sensorMacAddress = sensorMacAddress.toUpperCase();

    const sensorRepo = new SensorRepository();
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();

    const network = await networkRepo.getNetworkByCode(networkCode);
    const gateway = await gatewayRepo.getGatewayByMacAddress(network, gatewayMacAddress);
    // const sensor = await sensorRepo.getSensorByMacAddress(gateway, sensorMacAddress);
    await sensorRepo.deleteSensor(sensorMacAddress);
}
