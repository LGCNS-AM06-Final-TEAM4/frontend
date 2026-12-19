export const TOAST_REGION_ATTR = 'data-toast-region';

// 다이얼로그가 열린 채 토스트를 눌러도 바깥 클릭으로 보고 닫지 않게 함
export const keepOpenOnToast = (event: CustomEvent<{ originalEvent: PointerEvent }>) => {
  const target = event.detail.originalEvent.target;
  if (target instanceof Element && target.closest(`[${TOAST_REGION_ATTR}]`)) {
    event.preventDefault();
  }
};
