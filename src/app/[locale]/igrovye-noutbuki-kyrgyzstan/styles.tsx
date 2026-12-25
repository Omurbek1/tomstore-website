"use client";
// Стили в клиентском файле: на сервере у styled-components нет темы, и страница падает.
import styled from "styled-components";

export const NatHero = styled.section`
  background: linear-gradient(135deg, #1a0533 0%, #2d1060 50%, #4527a0 80%, #6a1b9a 100%);
  border-radius: 20px; padding: 3rem 2.5rem; margin-bottom: 2.5rem; color: #fff;
  h1 { color: #fff; margin-bottom: 0.75rem; }
  p  { color: rgba(255,255,255,0.88); font-size: 15px; line-height: 1.7; max-width: 680px; margin: 0; }
`;

export const BadgeRow = styled.div`display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.75rem;`;

export const Badge = styled.div`
  background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.25);
  border-radius: 20px; padding: 0.45rem 1.1rem; font-size: 13px; color: #fff; font-weight: 500;
`;

export const ProductGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1rem; margin-bottom: 2rem;
  a { display: block; border: 1px solid ${({ theme }) => theme.colors.gray[200]}; border-radius: 12px; padding: 0.75rem; text-decoration: none; color: inherit; transition: box-shadow 0.2s;
    &:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.12); }
    img { width: 100%; height: 140px; object-fit: contain; border-radius: 8px; margin-bottom: 0.5rem; }
    .title { font-size: 12px; font-weight: 600; margin-bottom: 0.25rem; line-height: 1.4; }
    .price { font-size: 14px; font-weight: 700; color: ${({ theme }) => theme.colors.primary.main}; }
  }
`;

export const SeoBox = styled.section`
  background: #f7fafd; border-radius: 14px; padding: 1.75rem 2rem; margin-bottom: 2rem;
  p { font-size: 14px; line-height: 1.8; color: #444; }
`;

export const FaqItem = styled.details`
  border: 1px solid ${({ theme }) => theme.colors.gray[200]}; border-radius: 10px;
  margin-bottom: 0.75rem; overflow: hidden;
  summary {
    padding: 1rem 1.25rem; font-size: 15px; font-weight: 600; cursor: pointer;
    color: ${({ theme }) => theme.colors.text.primary}; list-style: none;
    display: flex; justify-content: space-between; align-items: center;
    &::-webkit-details-marker { display: none; }
    &::after { content: "+"; font-size: 18px; color: ${({ theme }) => theme.colors.primary.main}; }
  }
  &[open] summary::after { content: "−"; }
  .answer { padding: 0 1.25rem 1rem; font-size: 14px; line-height: 1.7; color: ${({ theme }) => theme.colors.text.secondary}; }
`;
