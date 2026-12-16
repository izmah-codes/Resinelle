import WishlistClient from "../wishlist/WishlistClient";
import { getPublishedProducts } from "@/lib/catalog-repo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Favourites — Resinelle Studio",
  description: "Your saved handcrafted Resinelle pieces.",
};

export default async function FavouritesPage() {
  const products = await getPublishedProducts();
  return <WishlistClient products={products} />;
}
