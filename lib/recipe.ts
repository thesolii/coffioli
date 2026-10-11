export type Blend = "100/0" | "70/30" | "50/50" | "30/70";
export type Roast = "light" | "medium" | "dark";
export type Base = "black" | "milk" | "cream";
export type Flavor = "vanilla" | "caramel" | "chocolate" | "hazelnut" | "cinnamon";
export type Temperature = "hot" | "iced";

export const stylesByBase = {
  black: ["Espresso", "Doppio", "Americano", "Long Black", "Ristretto", "Lungo"],
  milk: ["Latte", "Cappuccino", "Flat White", "Cortado", "Macchiato", "Mocha"],
  cream: ["Breve", "Espresso con Panna", "Vienna Coffee", "Einspänner", "Mocha Breve"],
} as const;

export type CoffeeStyle = (typeof stylesByBase)[Base][number];

export type Recipe = {
  blend: Blend;
  roast: Roast;
  base: Base;
  flavors: Flavor[];
  style: CoffeeStyle;
  temperature: Temperature;
};

export const initialRecipe: Recipe = {
  blend: "70/30",
  roast: "medium",
  base: "milk",
  flavors: [],
  style: "Latte",
  temperature: "hot",
};
