import styled from 'styled-components';

export const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding-top: 0.75rem;
`;

export const Current = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  margin: 0 ${({ theme }) => theme.spacing.s24};
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  border-radius: ${({ theme }) => theme.radius.r16};
`;

export const CurrentThumb = styled.span`
  flex-shrink: 0;
  width: 3rem;
  height: 3rem;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r4};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export const CurrentText = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  min-width: 0;
`;

export const CurrentLabel = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const CurrentName = styled.p`
  ${({ theme }) => theme.typography.body.m500};
  overflow: hidden;
  color: ${({ theme }) => theme.colors.grayScale.black};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const CurrentPrice = styled.p`
  ${({ theme }) => theme.typography.body.m500};
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const Divider = styled.hr`
  height: 0.0625rem;
  margin: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24};
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border: none;
`;

export const SectionTitle = styled.h3`
  ${({ theme }) => theme.typography.body.m600};
  padding: 0 ${({ theme }) => theme.spacing.s24};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Sorts = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: 0 ${({ theme }) => theme.spacing.s24};
`;

export const Candidates = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: 0 ${({ theme }) => theme.spacing.s24};
  list-style: none;
`;

export const Search = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: 0 ${({ theme }) => theme.spacing.s24};
`;

export const SearchBar = styled.label`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  height: 3rem;
  padding: 0 ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border: 0.0938rem solid ${({ theme }) => theme.colors.primary.pp500};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};

  > svg {
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
  }
`;

export const SearchInput = styled.input`
  ${({ theme }) => theme.typography.body.l400};
  flex: 1;
  min-width: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  background: transparent;
  border: none;
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }

  &::-webkit-search-cancel-button {
    display: none;
  }
`;

export const ClearButton = styled.button`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 1.25rem;
  height: 1.25rem;
  color: ${({ theme }) => theme.colors.grayScale.gy400};

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`;

export const Hint = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const Results = styled.div`
  padding-top: ${({ theme }) => theme.spacing.s16};
`;

export const Footer = styled.div`
  padding: ${({ theme }) => theme.spacing.s16} ${({ theme }) => theme.spacing.s24}
    ${({ theme }) => theme.spacing.s24};
`;
