import { Network as NetworkDTO } from "@dto/Network";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { mapNetworkDAOToDTO } from "@services/mapperService";
import {findOrThrowNotFound} from "@utils";

export async function getAllNetworks(): Promise<NetworkDTO[]> {
    const networkRepo = new NetworkRepository();
    const networks = await networkRepo.getAllNetworks();
    return networks.map(mapNetworkDAOToDTO);
}

export async function getNetworkByCode(code:string): Promise<NetworkDTO> {
    code = code.toUpperCase();
    const networkRepo = new NetworkRepository();
    findOrThrowNotFound(
        [await networkRepo.getNetworkByCode(code)],
        () => true,
        `Network with code '${code}' not found`
    )
    const network = await networkRepo.getNetworkByCode(code);
    return mapNetworkDAOToDTO(network);
}

export async function createNetwork(networkDTO: NetworkDTO): Promise<void> {
    networkDTO.code = networkDTO.code.toUpperCase();
    const networkRepo = new NetworkRepository();
    await networkRepo.createNetwork(networkDTO.code.toUpperCase(), networkDTO.name, networkDTO.description);
}

export async function updateNetwork(code: string, networkDTO: NetworkDTO): Promise<void> {
    code = code.toUpperCase();
    networkDTO.code = networkDTO.code.toUpperCase();
    const networkRepo = new NetworkRepository();
    await networkRepo.updateNetwork(code, networkDTO);
}

export async function deleteNetwork(code: string): Promise<void> {
    code = code.toUpperCase();
    const networkRepo = new NetworkRepository();
    await networkRepo.deleteNetwork(code);
}
