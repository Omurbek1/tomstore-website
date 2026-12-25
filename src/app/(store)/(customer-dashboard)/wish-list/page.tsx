"use client";

import { Fragment } from "react";
import { IconHeartFilled } from "@tabler/icons-react";
import { useQueries } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import Grid from "@component/grid/Grid";
import FlexBox from "@component/FlexBox";
import { Button } from "@component/buttons";
import ProductCard from "@component/product-card";
import DashboardPageHeader from "@component/DashboardPageHeader";
import { useWishlistItems } from "@hook/useWishlist";
import { useChangeCartAmount } from "@hook/useCart";
import { H5 } from "@component/Typography";
import { useBranch } from "@context/BranchContext";
import { storefrontProductQueryOptions } from "@utils/__api__/storefront";

export default function WishList() {
  const t = useTranslations("dashboard");
  const wishlistItems = useWishlistItems();
  const { branchParam, activeBranch, resolved } = useBranch();
  // В избранном лежат цены на день добавления — берём нынешние выбранного магазина.
  const current = useQueries({
    queries: wishlistItems.map((item) => ({
      ...storefrontProductQueryOptions(item.slug, branchParam),
      enabled: resolved,
    })),
  }).map((query) => query.data?.product);
  const changeCartAmount = useChangeCartAmount();

  const handleAddAllToCart = () => {
    wishlistItems.forEach((item, i) => {
      const product = current[i];
      if (product?.soldInBranch === false) return;
      changeCartAmount({
        id: item.id,
        slug: item.slug,
        name: item.title,
        price: product?.price ?? item.price,
        imgUrl: item.imgUrl,
        qty: 1,
        branchId: product ? (activeBranch?.id ?? null) : null,
      });
    });
  };

  return (
    <Fragment>
      <DashboardPageHeader
        title={t("headers.myWishList")}
        Icon={<IconHeartFilled size={27} />}
        button={
          wishlistItems.length > 0 ? (
            <Button color="primary" onClick={handleAddAllToCart}>
              {t("buttons.addAllToCart")}
            </Button>
          ) : undefined
        }
      />

      {wishlistItems.length === 0 ? (
        <FlexBox justifyContent="center" alignItems="center" mt="4rem">
          <H5 color="text.muted">{t("emptyWishlist")}</H5>
        </FlexBox>
      ) : (
        <Grid container spacing={6}>
          {wishlistItems.map((item, i) => (
            <Grid item lg={4} sm={6} xs={6} key={item.id}>
              <ProductCard product={current[i] ?? { ...item, id: String(item.id), thumbnail: item.imgUrl }} />
            </Grid>
          ))}
        </Grid>
      )}
    </Fragment>
  );
}
