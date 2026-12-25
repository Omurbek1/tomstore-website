"use client";

import { Fragment } from "react";
import { useRouter } from "next/navigation";

import Grid from "@component/grid/Grid";
import FlexBox from "@component/FlexBox";
import Pagination from "@component/pagination";
import { SemiSpan } from "@component/Typography";
import ProductCard from "@component/product-card";
import { renderProductCount } from "@utils/utils";
import Product from "@models/product.model";
import { Meta } from "interfaces";

// ==============================================================
interface Props {
  meta: Meta;
  products: Product[];
}
// ==============================================================

export default function SaleProducts({ products, meta }: Props) {
  const { push } = useRouter();
  const handlePageChange = (page: number) => push(`?page=${page + 1}`);

  return (
    <Fragment>
      <Grid container spacing={6}>
        {products.map((item: Product, ind: number) => (
          <Grid item lg={3} md={4} sm={6} xs={6} key={ind}>
            <ProductCard product={item} />
          </Grid>
        ))}
      </Grid>

      <FlexBox flexWrap="wrap" justifyContent="space-between" alignItems="center" my="4rem">
        <SemiSpan>{renderProductCount(meta.page - 1, meta.pageSize, meta.total)}</SemiSpan>
        <Pagination onChange={handlePageChange} pageCount={meta.totalPage} />
      </FlexBox>
    </Fragment>
  );
}
