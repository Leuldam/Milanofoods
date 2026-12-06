export function getIceCreamImageUrl(flavor?: string | null): string {
  switch (flavor?.trim().toLowerCase()) {
    case "strawberry":
      return "/icecream/strawberry.png";
    case "chocolate":
      return "/icecream/chocolate.png";
    case "mango":
      return "/icecream/mango.png";
    case "vanilla":
      return "/icecream/vanilla.png";
    default:
      return "/icecream/icecreamain.png";
  }
}
