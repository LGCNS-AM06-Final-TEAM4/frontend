import styled from 'styled-components';

export const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s16};
  padding: ${({ theme }) => theme.spacing.s16} ${({ theme }) => theme.spacing.s24};
`;

export const SectionTitle = styled.h2`
  ${({ theme }) => theme.typography.body.m600};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const DarkBox = styled.div`
  padding: 0 ${({ theme }) => theme.spacing.s8};
  background-color: ${({ theme }) => theme.colors.grayScale.gy800};
  border-radius: ${({ theme }) => theme.radius.r8};
`;

export const ImagePlaceholder = styled.div`
  height: 7.5rem;
  background-color: ${({ theme }) => theme.colors.mole.cream};
`;

export const CardBody = styled.div`
  padding: ${({ theme }) => theme.spacing.s16};
`;
