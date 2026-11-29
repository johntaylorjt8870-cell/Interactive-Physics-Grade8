// Book questions: feedback appears only after a selected answer is checked.
document.querySelectorAll('.quiz').forEach((quiz) => {
  const feedback = quiz.querySelector('.feedback');
  quiz.querySelectorAll('input').forEach((input) => {
    input.addEventListener('change', () => { feedback.textContent = ''; });
  });
  quiz.querySelector('.check').addEventListener('click', () => {
    const selected = quiz.querySelector('input:checked');
    if (!selected) { feedback.textContent = 'اختر إجابة أولاً.'; return; }
    feedback.textContent = selected.value === quiz.dataset.answer
      ? `إجابة صحيحة. ${quiz.dataset.explanation}`
      : 'حاول مرة أخرى؛ راجع القاعدة في الدرس.';
  });
  quiz.querySelector('.reset').addEventListener('click', () => {
    quiz.querySelectorAll('input').forEach((input) => { input.checked = false; });
    feedback.textContent = '';
  });
});
