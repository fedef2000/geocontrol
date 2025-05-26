import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { NetworkDAO } from "@dao/NetworkDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { Network as NetworkDTO} from "@dto/Network";

export class NetworkRepository {
    private repo: Repository<NetworkDAO>;

    constructor() {
        this.repo = AppDataSource.getRepository(NetworkDAO);
    }

    getAllNetworks(): Promise<NetworkDAO[]> {
        return this.repo.find({relations: ["gateways", "gateways.sensors"]});
    }

    async getNetworkByCode(code:string): Promise<NetworkDAO> {
        // return this.repo.findOne({where: {code}, relations: ["gateways", "gateways.sensors"]});
        return findOrThrowNotFound(
            await this.repo.find({where: {code}, relations: ["gateways", "gateways.sensors"]}),
            () => true,
            `Network with code ${code} not found`
        );
    }

    async createNetwork(
        code: string,
        name: string,
        description: string
    ): Promise<NetworkDAO> {
        throwConflictIfFound(
            await this.repo.find({ where: { code } }),
            () => true,
            `Entity with code '${code}' already exists`
        );
        return this.repo.save({
            code: code,
            name: name,
            description: description,
            gateways: []
        });
    }

    async updateNetwork(code: string, updatedNetwork: NetworkDTO): Promise<void> {
        const existing = await this.repo.find({ where: { code: updatedNetwork.code } });

        throwConflictIfFound(
            existing.filter(e => e.code !== code), // Escludi l'entità corrente
            () => true,
            `Entity with code '${updatedNetwork.code}' already exists`
        );

        const target = await this.repo.findOne({ where: { code } });
        if (!target) {
            throw new Error(`Network with code '${code}' not found`);
        }

        await this.repo.update({ code }, {
            code: updatedNetwork.code,
            name: updatedNetwork.name,
            description: updatedNetwork.description
        });
    }

    async deleteNetwork(code: string): Promise<void> {
        findOrThrowNotFound(
            await this.repo.find({ where: { code } }),
            () => true,
            `Network with code '${code}' not found`
        )
        await this.repo.remove(await this.getNetworkByCode(code));
    }
    
}
