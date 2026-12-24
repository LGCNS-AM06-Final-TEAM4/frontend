import { useId } from 'react';
import { useTheme } from 'styled-components';
import * as S from './SpotlightMask.styles';

export interface SpotlightHole {
  id: string;
  rect: DOMRect;
}

interface SpotlightMaskProps {
  holes: SpotlightHole[];
}

export function SpotlightMask({ holes }: SpotlightMaskProps) {
  const maskId = useId();
  const theme = useTheme();

  return (
    <>
      <S.MaskSvg aria-hidden>
        <defs>
          <mask id={maskId}>
            <rect width="100%" height="100%" fill="white" />
            {holes.map(({ id, rect }) => (
              <rect
                key={id}
                x={rect.left - 2}
                y={rect.top - 2}
                width={rect.width + 4}
                height={rect.height + 4}
                rx={999}
                fill="black"
              />
            ))}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill={theme.colors.transparency.bk85}
          mask={`url(#${maskId})`}
        />
      </S.MaskSvg>

      {holes.map(({ id, rect }) => (
        <S.Ring
          key={id}
          style={{
            top: rect.top - 4,
            left: rect.left - 4,
            width: rect.width + 8,
            height: rect.height + 8,
          }}
        />
      ))}
    </>
  );
}
