import {createTokenDTO, createErrorDTO, createNetworkDTO} from "@services/mapperService";
import { Token } from "@dto/Token";
import { ErrorDTO} from "@dto/ErrorDTO";
import {exceptions} from "winston";

describe("Mapper service test", () => {
    it("should map SensorDAO to SensorDTO", () => {
        let token = { token: "token123" } as Token;
        expect(createTokenDTO("token123").token).toEqual(token.token);
    });

    it("remove null attributes", () => {
        const emptyErrorDTO: ErrorDTO = createErrorDTO(500, null);
        expect(emptyErrorDTO.code).toBe(500);
        expect(emptyErrorDTO.message).toBeUndefined();
        expect(emptyErrorDTO.name).toBeUndefined();
    })

})