import { describe, expect, it } from "bun:test";
import { padronize_phone_number } from "../helpers";

describe("helpers", () => {
  it("lança erro se tiver menos de 12 caracteres", async () => {
    expect(() => padronize_phone_number("55(67)99999-99")).toThrow("Telefone inválido");
  });

  it("lança erro se tiver mais do que 13 caracteres", async () => {
    expect(() => padronize_phone_number("55(67)99999-99999")).toThrow("Telefone inválido");
  });

  it("retorna o número de telefone no formato correto", async () => {
    expect(padronize_phone_number("55(67)99999-9999")).toBe("556799999999");
  });
});
