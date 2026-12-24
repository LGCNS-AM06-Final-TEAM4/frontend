import styled from 'styled-components';

export const Page = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
`;

export const Hero = styled.div`
  position: relative;
  flex-shrink: 0;
  height: 18.75rem;
  margin-bottom: -1.75rem;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
`;

export const HeroImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const Scrim = styled.div`
  position: absolute;
  inset: 0 0 auto;
  height: 7.5rem;
  background: linear-gradient(to bottom, rgb(0 0 0 / 45%), rgb(0 0 0 / 0%));
`;

export const Actions = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24} 0;
`;

export const SaveButton = styled.button<{ $saved: boolean }>`
  display: inline-flex;
  align-items: center;
  height: 3rem;
  padding: 0 ${({ theme }) => theme.spacing.s4};
  cursor: ${({ $saved }) => ($saved ? 'default' : 'pointer')};
  touch-action: manipulation;
`;

export const SavePill = styled.span<{ $saved: boolean }>`
  ${({ theme }) => theme.typography.body.m600};
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  height: 2.25rem;
  padding: 0 0.75rem;
  color: ${({ theme, $saved }) =>
    $saved ? theme.colors.grayScale.gy600 : theme.colors.primary.pp500};
  background-color: ${({ theme, $saved }) =>
    $saved ? theme.colors.grayScale.white : theme.colors.primary.pp100};
  border-radius: ${({ theme }) => theme.radius.full};

  svg {
    width: 1rem;
    height: 1rem;
  }

  path {
    stroke-width: 2.25;
  }
`;

export const Sheet = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  padding: ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s24} 10.625rem;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: 1.75rem 1.75rem 0 0;
`;

export const Divider = styled.hr`
  height: 0.0625rem;
  margin: ${({ theme }) => theme.spacing.s8} 0;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
  border: none;
`;

export const SectionHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const SectionLabel = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const SectionTitle = styled.h2`
  ${({ theme }) => theme.typography.header.h4};
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const ItemList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  list-style: none;
`;

export const AddRow = styled.button`
  ${({ theme }) => theme.typography.body.m500};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  border: 0.0938rem dashed ${({ theme }) => theme.colors.grayScale.gy200};
  border-radius: ${({ theme }) => theme.radius.r16};

  svg {
    width: 1.245rem;
    height: 1.245rem;
  }
`;

export const Pantry = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r16};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export const PantryTitle = styled.h3`
  ${({ theme }) => theme.typography.body.s600};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Tags = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s8};
  list-style: none;
`;

export const Tag = styled.li`
  ${({ theme }) => theme.typography.body.s600};
  display: inline-flex;
  align-items: center;
  height: 1.375rem;
  padding: 0 ${({ theme }) => theme.spacing.s8};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: 0.375rem;
`;

export const FooterArea = styled.div`
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 5;
  padding: 6.875rem ${({ theme }) => theme.spacing.s24} max(1.5rem, env(safe-area-inset-bottom));
  pointer-events: none;
  background: linear-gradient(
    to bottom,
    rgb(255 255 255 / 0%),
    ${({ theme }) => theme.colors.grayScale.white} 45%
  );
`;

export const Footer = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  pointer-events: auto;

  > button {
    flex: 1 1 0;
    min-width: 0;
  }
`;
