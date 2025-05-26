import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { NetworkDAO } from "@dao/NetworkDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { deleteSensor } from "@controllers/sensorController";
import { Gateway } from "@dto/Gateway";

export class GatewayRepository {
    private repo: Repository<GatewayDAO>;

    constructor() {
        this.repo = AppDataSource.getRepository(GatewayDAO);
    }

    getAllGateways(network: NetworkDAO): Promise<GatewayDAO[]> {
        return this.repo.find({ where: { network: network }, relations: ["sensors"] });
    }

    async createGateway(
        macAddress: string,
        name: string,
        description: string,
        network: NetworkDAO
    ): Promise<GatewayDAO> {
        throwConflictIfFound(
            await this.repo.find({ where: { macAddress } }),
            () => true,
            `Gateway with MAC address '${macAddress}' already exists`
        );
        return this.repo.save({
            macAddress: macAddress,
            name: name,
            description: description,
            network: network,
            sensors: []
        });
    }

    async getGatewayByMacAddress(network: NetworkDAO, macAddress: string): Promise<GatewayDAO> {
        return findOrThrowNotFound(
            await this.repo.find({ where: { macAddress, network }, relations: ["sensors"] }),
            () => true,
            `Gateway with MAC ${macAddress} not found`
        );
    }

    async updateGateway(
        networkCode: string,
        gatewayMacAddress: string,
        updatedGateway: Gateway
    ): Promise<void> {
        const networkRepo = new NetworkRepository();
        const network = await networkRepo.getNetworkByCode(networkCode);

        // if (updatedGateway.macAddress !== gatewayMacAddress) {
        //     const duplicate = await this.getGatewayByMacAddress(network, updatedGateway.macAddress)

        //     throwConflictIfFound(
        //         // duplicate ? [duplicate] : [],
        //         await this.getGatewayByMacAddress(network, updatedGateway.macAddress),
        //         () => true,
        //         `Gateway with MAC address '${updatedGateway.macAddress}' already exists`
        //     );
        // }

        // check if updatedGateway's Mac is alredy in use
        throwConflictIfFound(
            await this.repo.find({ where: { macAddress: updatedGateway.macAddress } }),
            () => true,
            `Gateway with MAC address '${updatedGateway.macAddress}' already exists`
        );

        // check if gateway 
        findOrThrowNotFound(
            await this.repo.find({ where: { macAddress: gatewayMacAddress, network: network } }),
            () => true,
            `Gateway with MAC address '${gatewayMacAddress}' not found`
        )

        await this.repo.update(
            { macAddress: gatewayMacAddress },
            {
                macAddress: updatedGateway.macAddress,
                name: updatedGateway.name,
                description: updatedGateway.description,
                network: network
            }
        );
    }

    async deleteGateway(networkCode: string, macAddress: string): Promise<void> {
        const networkRepo = new NetworkRepository();
        const network = findOrThrowNotFound(
            [await networkRepo.getNetworkByCode(networkCode)],
            () => true,
            `Network with code '${networkCode}' not found`
        )
        const gateway = findOrThrowNotFound(
            [await this.getGatewayByMacAddress(network, macAddress)],
            () => true,
            `Gateway with MAC address '${macAddress}' not found`
        )
        for (const sensor of gateway.sensors) {
            await deleteSensor(network.code, gateway.macAddress, sensor.macAddress);
        }

        await this.repo.remove(gateway);
    }

}
