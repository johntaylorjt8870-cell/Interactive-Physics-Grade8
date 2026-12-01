export const unit4SimulationMarkup = (id) => {
  // Mock markup for the simulation based on the lesson structure
  return `<div class="simulation-container" data-simulation-id="${id}"><div class="simulation-view">محاكاة: ${id}</div><button class="simulation-control">تشغيل</button></div>`;
};

export const mountUnit4Simulations = (view) => {
  // Mount simulations logic - only for the current view (page)
  const containers = view.querySelectorAll('.simulation-container');
  containers.forEach(container => {
    const control = container.querySelector('.simulation-control');
    if (control) {
      control.addEventListener('click', () => {
        container.classList.toggle('active');
      });
    }
  });
};
