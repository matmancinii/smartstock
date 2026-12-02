import { describe, expect, it } from "vitest";
import { applyMove, statusOf, validateMove, type Product } from "@/lib/stock-logic";

const p: Product = { id: "a", nome: "X", cat: "C", qty: 5, min: 3, price: 10 };
describe("stock rules", () => {
  it("classifies status", () => {
    expect(statusOf({ qty: 0, min: 3 })).toBe("zerado");
    expect(statusOf({ qty: 3, min: 3 })).toBe("baixo");
    expect(statusOf({ qty: 4, min: 3 })).toBe("normal");
  });
  it("blocks exits greater than balance", () => {
    expect(validateMove(p, "out", 6)).not.toBeNull();
    expect(validateMove(p, "out", 5)).toBeNull();
    expect(validateMove(p, "in", 100)).toBeNull();
  });
  it("applies moves", () => {
    expect(applyMove([p], "a", "out", 2)[0]?.qty).toBe(3);
    expect(applyMove([p], "a", "in", 2)[0]?.qty).toBe(7);
  });
});
