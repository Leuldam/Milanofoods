export type Product = { id:string; sku?:string; slug:string; name:string; category:string; price?:number; image:string; description:string; badge?:string; size:string; flavor?:string | null; variantType?:string | null; isPublished?:boolean; minimumOrderQuantity?:number; promotionEnabled?:boolean; promotionDiscountPercent?:string | number | null; packagingOptions?:{id:string;label:string;unitsPerPackage:number}[]; galleryImageUrls?:string[]; };
const mojitoSyrupImageMatches = [
 ["milanospecial", "/mojitosyrup/milanospecial.png"],
 ["tropicalorange", "/mojitosyrup/tropiacalorange.png"],
 ["tropicalblue", "/mojitosyrup/tropicalblue.png"],
 ["passionfruit", "/mojitosyrup/passionfruit.png"],
 ["watermelon", "/mojitosyrup/watermelon.png"],
 ["strawberry", "/mojitosyrup/strawberry.png"],
 ["pineapple", "/mojitosyrup/pineapple.png"],
 ["cinnamon", "/mojitosyrup/cinnamon.png"],
 ["coconut", "/mojitosyrup/coconut.png"],
 ["lemon", "/mojitosyrup/lemon.png"],
 ["peach", "/mojitosyrup/peach.png"],
 ["mango", "/mojitosyrup/mango.png"],
 ["apple", "/mojitosyrup/apple.png"],
 ["kiwi", "/mojitosyrup/kiwi.png"],
 ["orange", "/mojitosyrup/orange.png"],
 ["special", "/mojitosyrup/milanospecial.png"],
 ["tropical", "/mojitosyrup/tropicalblue.png"],
 ["mint", "/mojitosyrup/mint.png"],
] as const;

export function getMojitoSyrupImage(
 flavor?: string | null,
 name?: string | null,
 slug?: string | null,
): string | undefined {
 const productText = `${flavor ?? ""} ${name ?? ""} ${slug ?? ""}`
  .toLowerCase()
  .replace(/[^a-z0-9]/g, "");
 return mojitoSyrupImageMatches.find(([match]) => productText.includes(match))?.[1];
}

const mojitoSyrupImage = (flavor: string) =>
 getMojitoSyrupImage(flavor) ?? "/images/mojitol.png";
export const products: Product[] = [
 {id:"mint",slug:"mint-mojito-syrup",name:"Mint Mojito Syrup",category:"Mojito Syrups",price:450,image:mojitoSyrupImage("Mint"),description:"A refreshing mint-forward syrup for bright, cooling beverage creations.",badge:"Bestseller",size:"750 ml"},
 {id:"strawberry",slug:"strawberry-mojito-syrup",name:"Strawberry Mojito Syrup",category:"Mojito Syrups",price:450,image:mojitoSyrupImage("Strawberry"),description:"A vibrant strawberry flavor for colorful mocktails and fruit drinks.",size:"750 ml"},
 {id:"pineapple",slug:"pineapple-mojito-syrup",name:"Pineapple Mojito Syrup",category:"Mojito Syrups",price:450,image:mojitoSyrupImage("Pineapple"),description:"A tropical pineapple flavor for refreshing beverage recipes.",size:"750 ml"},
 {id:"mango",slug:"mango-mojito-syrup",name:"Mango Mojito Syrup",category:"Mojito Syrups",price:450,image:mojitoSyrupImage("Mango"),description:"A sunny mango flavor for tropical drinks and creative mocktails.",size:"750 ml"},
 {id:"lemon",slug:"lemon-mojito-syrup",name:"Lemon Mojito Syrup",category:"Mojito Syrups",price:450,image:mojitoSyrupImage("Lemon"),description:"A bright citrus-style syrup for fresh and lively drinks.",size:"750 ml"},
 {id:"tropical",slug:"tropical-mojito-syrup",name:"Tropical Mojito Syrup",category:"Mojito Syrups",price:480,image:mojitoSyrupImage("Tropical"),description:"A tropical-inspired flavor for colorful signature beverages.",size:"750 ml"},
 {id:"peach",slug:"peach-mojito-syrup",name:"Peach Mojito Syrup",category:"Mojito Syrups",price:450,image:mojitoSyrupImage("Peach"),description:"A soft, fruity peach flavor for refreshing drinks.",size:"750 ml"},
 {id:"orange",slug:"orange-mojito-syrup",name:"Orange Mojito Syrup",category:"Mojito Syrups",price:450,image:mojitoSyrupImage("Orange"),description:"A lively orange flavor for colorful beverage menus.",size:"750 ml"},
 {id:"coconut",slug:"coconut-mojito-syrup",name:"Coconut Mojito Syrup",category:"Mojito Syrups",price:450,image:mojitoSyrupImage("Coconut"),description:"A tropical coconut-inspired syrup for creative drinks.",size:"750 ml"},
 {id:"special",slug:"milano-special-syrup",name:"Milano Special Syrup",category:"Mojito Syrups",price:520,image:mojitoSyrupImage("Milano Special"),description:"A signature flavor concept from the Milano range. Confirm formulation and product details before launch.",badge:"Signature",size:"750 ml"}
];
export const categories = [
 {name:"Mojito Syrup",category:"Mojito Syrups",slug:"mojito-syrups",description:"Choose refreshing, fruit-inspired syrup flavors in 750 ml bottles.",image:"/images/mojitol.png"},
 {name:"Ice Cream Powder",category:"Ice Cream Powders",slug:"ice-cream-powders",description:"Strawberry, chocolate, mango, and vanilla in hard or soft styles.",image:"/icecream/icecreamain.png"},
 {name:"Milkshake Powder",category:"Milkshake Powders",slug:"milkshake-powders",description:"Four flavors available in powder and liquid formats.",image:"/images/milanomilk.png"}
];
export const recipes = [
 {
  slug:"ice-cream-bowl",
  title:"Classic Ice Cream Scoop & Soft Serve",
  category:"Ice Cream Powder",
  time:"5 min",
  serves:"2 bowls",
  image:"/icecream/icecreamain.png",
  description:"Smooth, creamy scoops or soft-serve made with Milano Ice Cream Powder (Fasting & Non-Fasting).",
  ingredients:["Milano Ice Cream Powder (Mango, Strawberry, Chocolate, or Vanilla)","Chilled water or milk as directed on pack","Fresh fruit or crushed biscuits to top"],
  steps:["Whisk Milano Ice Cream Powder with chilled liquid according to package ratios until smooth.","Churn in your soft-serve or hard ice cream machine until thick and set.","Scoop into chilled bowls and finish with fresh fruit."]
 },
 {
  slug:"creamy-milkshake",
  title:"Creamy Milano Milkshake",
  category:"Milkshake Powder",
  time:"3 min",
  serves:"1 glass",
  image:"/images/milanomilk.png",
  description:"A thick, café-style shake blended with cold milk and Milano Milkshake Powder.",
  ingredients:["250 ml cold milk","1 serving Milano Milkshake Powder","1 cup ice cubes"],
  steps:["Pour cold milk into a blender pitcher.","Add one serving of Milano Milkshake Powder and ice.","Blend for 25–30 seconds until velvety and frothy, then pour into a chilled glass."]
 },
 {
  slug:"strawberry-mojito",
  title:"Strawberry Mint Mojito",
  category:"Mojito Syrup",
  time:"4 min",
  serves:"1 glass",
  image:"/mojitosyrup/strawberry.png",
  description:"Refreshing sparkling cooler crafted with Milano Strawberry Mojito Syrup, lime, and fresh mint.",
  ingredients:["30 ml Milano Strawberry Mojito Syrup","20 ml fresh lime juice","6–8 fresh mint leaves","180 ml chilled sparkling water","1 cup ice cubes"],
  steps:["Gently press mint leaves and lime juice at the bottom of a tall glass.","Fill with ice cubes and pour in Milano Strawberry Mojito Syrup.","Top with chilled sparkling water, stir gently, and garnish with lime."]
 },
 /*
 {
  slug:"sparkling-lemonade",
  title:"Crisp Citrus Lemonade",
  category:"Lemonade",
  time:"3 min",
  serves:"1 glass",
  image:"/product/lemon.png",
  description:"Bright, cooling citrus lemonade mixed effortlessly with Milano Lemonade.",
  ingredients:["30 ml Milano Lemonade","200 ml chilled still or sparkling water","1 cup crushed ice","Fresh lemon slice & mint sprig"],
  steps:["Fill a tall glass three-quarters full with crushed ice.","Pour in Milano Lemonade and top with chilled water.","Stir briskly and garnish with a lemon slice."]
 },
 {
  slug:"iced-coffee-latte",
  title:"Iced Coffee Syrup Latte",
  category:"Coffee Syrup",
  time:"4 min",
  serves:"1 glass",
  image:"/images/mojitol.png",
  description:"Barista-style iced espresso layered over cold milk and aromatic Milano Coffee Syrup.",
  ingredients:["20 ml Milano Coffee Syrup","180 ml cold milk","Double shot espresso (or strong coffee)","1 cup ice cubes"],
  steps:["Pour Milano Coffee Syrup into a tall glass and fill with ice.","Pour cold milk over the ice.","Top slowly with freshly brewed espresso and stir before sipping."]
 }
 */
];
