import {Sensor as SensorDTO} from "@dto/Sensor";
import { SensorRepository} from "@repositories/SensorRepository";
import { mapSensorDAOToDTO} from "@services/mapperService";
import {GatewayRepository} from "@repositories/GatewayRepository";
import {NetworkRepository} from "@repositories/NetworkRepository";
import {findOrThrowNotFound} from "@utils";

export async function getAllSensors(networkCode: string, gatewayMacAddress: string): Promise<SensorDTO[]> {
    const sensorRepo = new SensorRepository();
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();
    const network = findOrThrowNotFound(
        [await networkRepo.getNetworkByCode(networkCode)],
        () => true,
        `Network with code '${networkCode}' not found`
    )
    const gateway = findOrThrowNotFound(
        [await gatewayRepo.getGatewayByMacAddress(network, gatewayMacAddress)],
        () => true,
        `Gateway with MAC address '${gatewayMacAddress}' not found`
    )

    return (await sensorRepo.getAllSensors(gateway)).map(mapSensorDAOToDTO);
}

export async function createSensor(sensor: SensorDTO, networkCode:string, gatewayMacAddress: string): Promise<void> {
    const sensorRepo = new SensorRepository();
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();
    const network = findOrThrowNotFound(
        [await networkRepo.getNetworkByCode(networkCode)],
        () => true,
        `Network with code '${networkCode}' not found`
    )
    const gateway = findOrThrowNotFound(
        [await gatewayRepo.getGatewayByMacAddress(network, gatewayMacAddress)],
        () => true,
        `Gateway with MAC address '${gatewayMacAddress}' not found`
    )

    await sensorRepo.createSensor(sensor.macAddress, sensor.name, sensor.description, sensor.variable, sensor.unit, gateway);
}

export async function getSensorByMacAddress(networkCode: string, gatewayMacAddress: string, SensorMacAddress: string): Promise<SensorDTO> {
    const sensorRepo = new SensorRepository();
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();
    const network = findOrThrowNotFound(
        [await networkRepo.getNetworkByCode(networkCode)],
        () => true,
        `Network with code '${networkCode}' not found`
    )
    const gateway = findOrThrowNotFound(
        [await gatewayRepo.getGatewayByMacAddress(network, gatewayMacAddress)],
        () => true,
        `Gateway with MAC address '${gatewayMacAddress}' not found`
    )
    const sensor = findOrThrowNotFound(
        [await sensorRepo.getSensorByMacAddress(gateway, SensorMacAddress)],
        () => true,
        `Sensor with MAC address '${SensorMacAddress}' not found`
    )

    return mapSensorDAOToDTO(sensor);
}

export async function updateSensor(networkCode: string, gatewayMacAddress: string, SensorMacAddress: string, updatedSensor: SensorDTO): Promise<void> {
    const sensorRepo = new SensorRepository();
    await sensorRepo.updateSensor(networkCode, gatewayMacAddress, SensorMacAddress, updatedSensor);
}

export async function deleteSensor(networkCode: string, gatewayMacAddress: string, SensorMacAddress: string): Promise<void> {
    const sensorRepo = new SensorRepository();
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();
    const network = await networkRepo.getNetworkByCode(networkCode);
    if (!network) {
        throw new Error(`Network with code '${networkCode}' not found`);
    }
    const gateway = await gatewayRepo.getGatewayByMacAddress(network, gatewayMacAddress);
    if (!gateway) {
        throw new Error(`Gateway with MAC address '${gatewayMacAddress}' not found`);
    }
    const sensor = await sensorRepo.getSensorByMacAddress(gateway, SensorMacAddress);
    if (!sensor) {
        throw new Error(`Sensor with MAC address '${SensorMacAddress}' not found`);
    }
    await sensorRepo.deleteSensor(sensor);
}
