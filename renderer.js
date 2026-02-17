window.addEventListener('DOMContentLoaded', () => {
  // Global variables (renderer)
  // Kept as properties on window so they are truly "global" and easy to inspect.
  window.data1 = null;
  window.data2 = null;
  window.data3 = null;

  const processButton = document.getElementById('process-btn');
  const processStatus = document.getElementById('process-status');

  function allDataLoaded() {
    return Array.isArray(window.data1) && Array.isArray(window.data2) && Array.isArray(window.data3);
  }

  function updateProcessState() {
    if (!processButton || !processStatus) return;

    if (allDataLoaded()) {
      processButton.disabled = false;
      processStatus.textContent = 'Ready. Click "Process data" to generate a result CSV.';
      processStatus.classList.remove('is-idle');
    } else {
      processButton.disabled = true;
      processStatus.textContent = 'Select all three CSV files to enable processing.';
      processStatus.classList.add('is-idle');
    }
  }

  const buttons = [
    { slot: 1, buttonId: 'csv-btn-1', labelId: 'csv-label-1' },
    { slot: 2, buttonId: 'csv-btn-2', labelId: 'csv-label-2' },
    { slot: 3, buttonId: 'csv-btn-3', labelId: 'csv-label-3' }
  ];

  buttons.forEach(({ slot, buttonId, labelId }) => {
    const button = document.getElementById(buttonId);
    const label = document.getElementById(labelId);

    if (!button || !label) return;

    button.addEventListener('click', async () => {
      const result = await window.api.selectAndLoadCsv(slot);
      if (!result) return;

      const { filePath, data } = result;

      // Assign to the corresponding global variable
      window[`data${slot}`] = data;

      // Update UI
      label.textContent = filePath || 'No file selected';
      label.title = filePath || '';
      label.classList.toggle('placeholder', !filePath);

      updateProcessState();
    });
  });

  if (processButton && processStatus) {
    processButton.addEventListener('click', async () => {
      if (!allDataLoaded()) {
        updateProcessState();
        return;
      }

      processButton.disabled = true;
      processStatus.textContent = 'Processing data and generating result.csv…';
      processStatus.classList.remove('is-idle');

      try {
        const result = await window.api.processData();
        if (result && result.filePath) {
          processStatus.textContent = 'Done. File Explorer has been opened at the result location.';
        } else {
          processStatus.textContent = 'Processing finished, but no file path was returned.';
        }
      } catch (err) {
        console.error('Error while processing data:', err);
        processStatus.textContent = 'Something went wrong while processing. Please check the console for details.';
      } finally {
        // Recompute state in case data have changed; keep enabled if still valid.
        updateProcessState();
      }
    });
  }

  // Initial state
  updateProcessState();
});

