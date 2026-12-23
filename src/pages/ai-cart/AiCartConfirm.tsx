import { useLocation, useNavigate } from 'react-router';
import PagePlaceholder from '@/components/PagePlaceholder';
import { ROUTES } from '@/constants/routes';
import { MOCK_SITUATION_SUMMARY } from '@/mocks/aiCartConditions';
import { CONDITION_ORDER, conditionLabel } from './conditions/conditionLabel';
import ConditionSheet from './conditions/ConditionSheet';
import type { SituationResult } from '@/services/aiCartService';
import type { SituationSummary } from './conditions/types';

export default function AiCartConfirm() {
  const navigate = useNavigate();
  const { state } = useLocation() as {
    state: { situation?: Partial<SituationResult & SituationSummary> } | null;
  };
  // TODO: 상황 추출 API(FN-CMB-009)가 요약, 인원, 조건을 주면 목업 대신 그 값 사용
  const situation: SituationSummary = {
    ...MOCK_SITUATION_SUMMARY,
    ...state?.situation,
    text: state?.situation?.text || MOCK_SITUATION_SUMMARY.text,
  };

  return (
    <>
      <PagePlaceholder title="AI 조건 확인" />
      <ConditionSheet
        open
        situation={situation}
        onRetry={() =>
          navigate(ROUTES.AI_CART_LISTENING, {
            replace: true,
            state: { cookMode: state?.situation?.cookMode },
          })
        }
        onConfirm={(conditions) =>
          navigate(ROUTES.LOADING_ANSWER, {
            state: {
              text: situation.text,
              summary: situation.summary,
              conditions: CONDITION_ORDER.map((kind) => conditionLabel(kind, conditions)).filter(
                Boolean,
              ),
            },
          })
        }
      />
    </>
  );
}
