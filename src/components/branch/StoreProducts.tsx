"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import styled from "styled-components";
import Box from "@component/Box";
import Card from "@component/Card";
import Grid from "@component/grid/Grid";
import { H2 } from "@component/Typography";
import { useBranch } from "@context/BranchContext";
import useCurrency from "@hook/useCurrency";
import type Product from "@models/product.model";
import {
  mapStorefrontProduct,
  storefrontCatalogQueryOptions,
  type StorefrontCatalogParams,
} from "@utils/__api__/storefront";

const ProductGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1rem; margin-bottom: 2rem;
  a { display: block; border: 1px solid ${({ theme }) => theme.colors.gray[200]}; border-radius: 12px; padding: 0.75rem; text-decoration: none; color: inherit; transition: box-shadow 0.2s;
    &:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    img { width: 100%; height: 140px; object-fit: contain; border-radius: 8px; margin-bottom: 0.5rem; }
    .title { font-size: 12px; font-weight: 600; margin-bottom: 0.25rem; line-height: 1.4; }
    .price { font-size: 14px; font-weight: 700; color: ${({ theme }) => theme.colors.primary.main}; }
  }
`;

const OrderCard = styled(Card)`
  overflow: hidden; display: flex; flex-direction: column;
  transition: box-shadow 150ms ease;
  &:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
  img { width: 100%; height: 160px; object-fit: contain; background: #f8f8f8; display: block; padding: 1rem; }
  .body { padding: 1rem; flex: 1; display: flex; flex-direction: column; gap: 0.4rem; }
  .pname { font-size: 13px; font-weight: 600; color: ${({ theme }) => theme.colors.text.primary}; line-height: 1.4;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .price { font-size: 15px; font-weight: 700; color: ${({ theme }) => theme.colors.primary.main}; }
  .cta { font-size: 13px; font-weight: 600; color: #fff; background: ${({ theme }) => theme.colors.primary.main};
    text-align: center; padding: 0.5rem; border-radius: 6px; text-decoration: none; margin-top: auto; display: block;
    &:hover { opacity: 0.9; } }
`;

function Price({ product }: { product: Product }) {
  const formatCurrency = useCurrency();
  const { price, oldPrice } = product;
  return (
    <div className="price">
      {formatCurrency(price, 0)}
      {!!oldPrice && oldPrice > price && (
        <del style={{ marginLeft: 6, opacity: 0.6, fontSize: "0.85em" }}>{formatCurrency(oldPrice, 0)}</del>
      )}
    </div>
  );
}

type Props = {
  heading: string;
  /** Условия списка: по ним же грузим товары другого магазина. */
  params: StorefrontCatalogParams;
  /** Товары основного магазина с сервера. */
  products: Product[];
  limit: number;
  /** Добавка к alt фото («в Бишкеке»). */
  altSuffix: string;
  more: { href: string; label: string };
  /** Подпись кнопки: с ней список рисуется карточками «Заказать». */
  cta?: string;
};

/** Товары на SEO-страницах — только выбранного магазина. Нет товаров — нет блока. */
export default function StoreProducts({ heading, params, products, limit, altSuffix, more, cta }: Props) {
  const locale = useLocale();
  const { branchParam, resolved } = useBranch();
  const { data, isPending } = useQuery({
    ...storefrontCatalogQueryOptions({ ...params, branch: branchParam }),
    enabled: !!branchParam,
  });
  const waiting = !resolved || (!!branchParam && isPending);
  const list = (branchParam && !isPending ? (data?.items ?? []).map(mapStorefrontProduct) : products).slice(0, limit);
  if (!list.length) return null;

  return (
    <Box mb="2.5rem" style={waiting ? { visibility: "hidden" } : undefined}>
      <H2 fontSize="18px" mb="1rem">
        {heading}
      </H2>
      {cta ? (
        <Grid container spacing={4}>
          {list.map((p) => (
            <Grid item lg={2} sm={4} xs={6} key={p.id}>
              <OrderCard borderRadius={12}>
                {p.thumbnail && (
                  <Image src={p.thumbnail} alt={`${p.title} ${altSuffix}`} width={320} height={320} loading="lazy" unoptimized />
                )}
                <div className="body">
                  <div className="pname">{p.title}</div>
                  <Price product={p} />
                  <Link href={`/${locale}/product/${p.slug}`} className="cta">
                    {cta}
                  </Link>
                </div>
              </OrderCard>
            </Grid>
          ))}
        </Grid>
      ) : (
        <ProductGrid>
          {list.map((p) => (
            <Link key={p.id} href={`/${locale}/product/${p.slug}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.thumbnail && <img src={p.thumbnail} alt={`${p.title} ${altSuffix}`} loading="lazy" />}
              <div className="title">{p.title}</div>
              <Price product={p} />
            </Link>
          ))}
        </ProductGrid>
      )}
      <Box mt="1rem" textAlign="center">
        <Link href={more.href} style={{ fontSize: 14, color: "#1565c0", fontWeight: 600, textDecoration: "none" }}>
          {more.label}
        </Link>
      </Box>
    </Box>
  );
}
