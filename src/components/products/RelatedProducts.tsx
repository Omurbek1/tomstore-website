import Box from "@component/Box";
import Grid from "@component/grid/Grid";
import { H3 } from "@component/Typography";
import ProductCard from "@component/product-card";
import Product from "@models/product.model";
import { useTranslations } from "next-intl";

// ============================================================
type Props = { products: Product[] };
// ============================================================

export default function RelatedProducts({ products }: Props) {
  const t = useTranslations("product");

  return (
    <Box mb="3.75rem">
      <H3 mb="1.5rem">{t("relatedProducts")}</H3>

      <Grid container spacing={8}>
        {products.map((item) => (
          <Grid item lg={3} md={4} sm={6} xs={6} key={item.id}>
            <ProductCard product={item} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
