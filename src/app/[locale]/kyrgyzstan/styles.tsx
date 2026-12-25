"use client";
// Стили в клиентском файле: на сервере у styled-components нет темы, и страница падает.
import styled from "styled-components";

export const NationalHero = styled.section`
  background: linear-gradient(135deg, #0a1628 0%, #0d2137 40%, #0e3a5a 80%, #1565c0 100%);
  border-radius: 20px;
  padding: 3rem 2.5rem;
  margin-bottom: 2.5rem;
  color: #fff;
  h1 { color: #fff; margin-bottom: 0.75rem; font-size: 28px; }
  p  { color: rgba(255,255,255,0.85); font-size: 15px; line-height: 1.7; max-width: 680px; margin: 0; }
`;

export const BadgeRow = styled.div`
  display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.75rem;
`;

export const Badge = styled.div`
  background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.25);
  border-radius: 20px; padding: 0.45rem 1.1rem; font-size: 13px; color: #fff; font-weight: 500;
`;

export const RegionCard = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.gray[200]};
  border-radius: 14px;
  padding: 1.1rem 1rem;
  background: #fff;
  transition: box-shadow 0.2s, transform 0.2s;
  text-decoration: none;
  display: block;
  color: inherit;
  &:hover {
    box-shadow: 0 4px 16px rgba(21,101,192,0.12);
    transform: translateY(-2px);
    border-color: #90caf9;
  }
  .name { font-size: 14px; font-weight: 700; color: #1565c0; margin-bottom: 0.25rem; }
  .meta { font-size: 12px; color: #888; }
`;

export const CategoryPill = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border: 1px solid ${({ theme }) => theme.colors.gray[200]};
  border-radius: 50px;
  padding: 0.6rem 1.25rem;
  font-size: 14px;
  font-weight: 600;
  background: #fff;
  text-decoration: none;
  color: inherit;
  transition: background 0.2s;
  &:hover { background: #e3f2fd; border-color: #90caf9; }
  .icon { font-size: 18px; }
`;

export const DeliveryTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  tr:nth-child(even) td { background: #f8fafc; }
  th { background: #1565c0; color: #fff; padding: 0.6rem 0.75rem; text-align: left; }
  td { padding: 0.55rem 0.75rem; border-bottom: 1px solid #e8edf2; }
  td:last-child { color: #1565c0; font-weight: 600; }
`;

export const SeoBox = styled.section`
  background: #f7fafd;
  border-radius: 14px;
  padding: 1.75rem 2rem;
  margin-bottom: 2rem;
  p { font-size: 14px; line-height: 1.8; color: #444; margin-bottom: 0.75rem; &:last-child { margin: 0; } }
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
