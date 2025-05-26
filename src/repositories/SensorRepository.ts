import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { GatewayDAO } from "@dao/GatewayDAO";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { Sensor as SensorDTO } from "@dto/Sensor";

export class SensorRepository {
    private repo: Repository<SensorDAO>;

    constructor() {
        this.repo = AppDataSource.getRepository(SensorDAO);
    }

    getAllSensors(gateway: GatewayDAO): Promise<SensorDAO[]> {
        return this.repo.find({ where: { gateway: gateway } });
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
            await this.repo.find({ where: { macAddress } }),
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
        return findOrThrowNotFound(
            await this.repo.find({ where: { macAddress, gateway } }),
            () => true,
            `Sensor with MAC ${macAddress} not found`
        )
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
        const network = await networkRepo.getNetworkByCode(networkCode);

        // Verifica gateway esistente
        const gateway = await gatewayRepo.getGatewayByMacAddress(network, gatewayMacAddress);

        // Verifica conflitti solo se stai cambiando MAC address
        // if (updatedSensor.macAddress !== sensorMacAddress) {
        //     const duplicate = await this.repo.findOne({
        //         where: { macAddress: updatedSensor.macAddress }
        //     });

        //     throwConflictIfFound(
        //         duplicate ? [duplicate] : [],
        //         () => true,
        //         `Sensor with MAC address '${updatedSensor.macAddress}' already exists`
        //     );
        // }

        // check if updatedSensor's Mac is alredy in use
        throwConflictIfFound(
            await this.repo.find({ where: { macAddress: updatedSensor.macAddress } }),
            () => true,
            `Sensor with MAC address '${updatedSensor.macAddress}' already exists`
        )

        // check if sensor exists
        findOrThrowNotFound(
            await this.repo.find({ where: { macAddress: sensorMacAddress, gateway: gateway } }),
            () => true,
            `Sensor with MAC address '${sensorMacAddress}' not found`
        )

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

    async deleteSensor(sensorMacAddress: string,): Promise<void> {
        // check if sensor exists
        const sensor = findOrThrowNotFound(
            await this.repo.find({ where: { macAddress: sensorMacAddress } }),
            () => true,
            `Sensor with MAC address '${sensorMacAddress}' not found`
        )

        await this.repo.remove(sensor);
    }
}
