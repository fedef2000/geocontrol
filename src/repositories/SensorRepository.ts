import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import {GatewayDAO} from "@dao/GatewayDAO";
import {GatewayRepository} from "@repositories/GatewayRepository";
import {NetworkRepository} from "@repositories/NetworkRepository";
import {Sensor as SensorDTO} from "@dto/Sensor";

export class SensorRepository {
    private repo: Repository<SensorDAO>;

    constructor() {
        this.repo = AppDataSource.getRepository(SensorDAO);
    }

    getAllSensors(gateway: GatewayDAO): Promise<SensorDAO[]> {
        return this.repo.find({where: {gateway:gateway}});
    }

    async createSensor(
        macAddress: string,
        name: string,
        description: string,
        variable: string,
        unit: string,
        gateway: GatewayDAO
    ): Promise<SensorDAO> {
        throwConflictIfFound(
            [await this.getSensorByMacAddress(gateway, macAddress)],
            () => true,
            `Sensor with MAC address '${macAddress}' already exists`
        );
        return this.repo.save({
            macAddress: macAddress,
            name: name,
            description: description,
            variable: variable,
            unit: unit,
            gateway: gateway
        });
    }

    async getSensorByMacAddress(gateway: GatewayDAO, macAddress: string): Promise<SensorDAO> {
        return this.repo.findOne({ where: { macAddress, gateway } });
    }

    async getSensorByMacAddressOnly(macAddress: string): Promise<SensorDAO> {
        return this.repo.findOne({where: {macAddress}})
    }

    async updateSensor(
        networkCode: string,
        gatewayMacAddress: string,
        sensorMacAddress: string,
        updatedSensor: SensorDTO
    ): Promise<void> {
        const gatewayRepo = new GatewayRepository();
        const networkRepo = new NetworkRepository();

        // Verifica rete esistente
        const network = findOrThrowNotFound(
            [await networkRepo.getNetworkByCode(networkCode)],
            () => true,
            `Network with code '${networkCode}' not found`
        );

        // Verifica gateway esistente
        const gateway = findOrThrowNotFound(
            [await gatewayRepo.getGatewayByMacAddress(network, gatewayMacAddress)],
            () => true,
            `Gateway with MAC address '${gatewayMacAddress}' not found`
        );

        // Verifica sensore esistente
        const sensor = findOrThrowNotFound(
            [await this.getSensorByMacAddress(gateway, sensorMacAddress)],
            () => true,
            `Sensor with MAC address '${sensorMacAddress}' not found`
        );

        // Verifica conflitti solo se stai cambiando MAC address
        if (updatedSensor.macAddress !== sensorMacAddress) {
            const duplicate = await this.repo.findOne({
                where: { macAddress: updatedSensor.macAddress }
            });

            throwConflictIfFound(
                duplicate ? [duplicate] : [],
                () => true,
                `Sensor with MAC address '${updatedSensor.macAddress}' already exists`
            );
        }

        // Esegui l'update diretto
        await this.repo.update(
            { macAddress: sensorMacAddress },
            {
                macAddress: updatedSensor.macAddress,
                name: updatedSensor.name,
                description: updatedSensor.description,
                variable: updatedSensor.variable,
                unit: updatedSensor.unit,
                gateway: gateway
            }
        );
    }

    async deleteSensor(sensor: SensorDAO,): Promise<void> {
        await this.repo.remove(sensor);
    }
}
