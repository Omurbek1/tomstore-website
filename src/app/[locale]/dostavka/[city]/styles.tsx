"use client";
// Стили в клиентском файле: на сервере у styled-components нет темы, и страница падает.
import styled from "styled-components";

export const HeroSection = styled.section`
  background: linear-gradient(135deg, #1565c0 0%, #0d47a1 100%);
  border-radius: 16px;
  padding: 2.5rem 2rem;
  margin-bottom: 2.5rem;
  color: #fff;

  h1 { color: #fff; margin-bottom: 0.5rem; }
  p  { color: rgba(255,255,255,0.85); font-size: 15px; line-height: 1.6; margin: 0; }
`;

export const BadgeRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.5rem;
`;

export const Badge = styled.div`
  background: rgba(255,255,255,0.15);
  border: 1px solid rgba(255,255,255,0.3);
  border-radius: 20px;
  padding: 0.4rem 1rem;
  font-size: 13px;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 0.4rem;
`;

export const FaqItem = styled.details`
  border: 1px solid ${({ theme }) => theme.colors.gray[200]};
  border-radius: 10px;
  padding: 0;
  margin-bottom: 0.75rem;
  overflow: hidden;

  summary {
    padding: 1rem 1.25rem;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    color: ${({ theme }) => theme.colors.text.primary};
    list-style: none;
    display: flex;
    justify-content: space-between;
    align-items: center;
    user-select: none;

    &::-webkit-details-marker { display: none; }
    &::after { content: "+"; font-size: 18px; color: ${({ theme }) => theme.colors.primary.main}; }
  }

  &[open] summary::after { content: "−"; }

  .answer {
    padding: 0 1.25rem 1rem;
    font-size: 14px;
    line-height: 1.7;
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

export const DeliveryTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;

  th, td {
    padding: 0.75rem 1rem;
    text-align: left;
    border-bottom: 1px solid ${({ theme }) => theme.colors.gray[200]};
  }

  th {
    font-weight: 700;
    color: ${({ theme }) => theme.colors.text.primary};
    background: ${({ theme }) => theme.colors.gray[100]};
  }

  td { color: ${({ theme }) => theme.colors.text.secondary}; }
  tr:last-child td { border-bottom: none; }
`;

export const CtaSection = styled.section`
  background: ${({ theme }) => theme.colors.primary.light};
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  margin-top: 2.5rem;

  a {
    display: inline-block;
    background: ${({ theme }) => theme.colors.primary.main};
    color: #fff;
    font-size: 15px;
    font-weight: 700;
    padding: 0.75rem 2rem;
    border-radius: 8px;
    text-decoration: none;
    margin-top: 1rem;
    transition: opacity 150ms ease;
    &:hover { opacity: 0.9; }
  }
`;
