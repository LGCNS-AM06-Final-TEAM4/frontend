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

export const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const BubbleBox = styled.div`
  padding-top: ${({ theme }) => theme.spacing.s8};
`;

export const SlotPlaceholder = styled.div`
  ${({ theme }) => theme.typography.body.s400};
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 7.5rem;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  border: 0.0625rem dashed ${({ theme }) => theme.colors.grayScale.gy200};
  border-radius: ${({ theme }) => theme.radius.r4};
`;
