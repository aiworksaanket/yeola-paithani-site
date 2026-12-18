import { Fresh } from "@/components/admin/Fresh";
import { ShopForm } from "@/components/admin/ShopForm";
import { admin } from "@/content/admin";
import { requireAdmin } from "@/lib/admin";

export default async function ShopDetails() {
  const { shop } = await requireAdmin();
  return (
    <div>
      <h1 className="text-[28px]">{admin.shop.title}</h1>
      <Fresh>
        <ShopForm
          version={shop.updated_at}
          initial={{
            name: shop.name,
            whatsappNumber: shop.whatsapp_number,
            phone: shop.phone,
            address: shop.address,
            hours: shop.hours,
            hoursTable: shop.hours_table ?? [],
            mapUrl: shop.map_url,
            instagramUrl: shop.instagram_url,
            googleReviewsUrl: shop.google_reviews_url,
            showPrices: shop.show_prices,
          }}
        />
      </Fresh>
    </div>
  );
}
