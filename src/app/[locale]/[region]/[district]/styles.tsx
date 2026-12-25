"use client";
// Стили в клиентском файле: на сервере у styled-components нет темы, и страница падает.
import styled from "styled-components";

export const DistrictHero = styled.section`
  background: linear-gradient(135deg, #1565c0 0%, #0277bd 100%);
  border-radius: 16px; padding: 2.5rem 2rem; margin-bottom: 2.5rem; color: #fff;
  h1 { color: #fff; margin-bottom: 0.5rem; }
  p  { color: rgba(255,255,255,0.85); font-size: 15px; line-height: 1.6; margin: 0; }
`;

export const BadgeRow = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.5rem;
`;

export const Badge = styled.div`
  background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3);
  border-radius: 20px; padding: 0.4rem 1rem; font-size: 13px; color: #fff;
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

export const FilterSeoBox = styled.section`
  background: ${({ theme }) => theme.colors.gray[100]}; border-radius: 12px;
  padding: 1.75rem; margin-bottom: 2rem;
  h2 { font-size: 17px; font-weight: 700; margin-bottom: 0.75rem; }
  p { font-size: 14px; line-height: 1.75; color: ${({ theme }) => theme.colors.text.secondary}; }
`;

export const FilterHero = styled.section`
  background: linear-gradient(135deg, #1a237e 0%, #283593 60%, #1565c0 100%);
  border-radius: 16px; padding: 2.5rem 2rem; margin-bottom: 2rem; color: #fff;
  h1 { color: #fff; margin-bottom: 0.5rem; }
  p { color: rgba(255,255,255,0.88); font-size: 15px; line-height: 1.6; margin: 0; }
`;

export const ProductGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1rem; margin-bottom: 2rem;
  a { display: block; border: 1px solid ${({ theme }) => theme.colors.gray[200]}; border-radius: 12px; padding: 0.75rem; text-decoration: none; color: inherit;
    img { width: 100%; height: 140px; object-fit: contain; border-radius: 8px; margin-bottom: 0.5rem; }
    .title { font-size: 12px; font-weight: 600; margin-bottom: 0.25rem; line-height: 1.4; }
    .price { font-size: 14px; font-weight: 700; color: ${({ theme }) => theme.colors.primary.main}; }
  }
`;
