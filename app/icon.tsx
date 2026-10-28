import { coffeeIcon } from "@/lib/coffee-icon";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return coffeeIcon(size.width);
}
