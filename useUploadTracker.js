import { useState, useEffect } from 'react';
import { get } from '../admin/api';

function useUploadTracker(endpoint, uploadResponse) {
  const POLL_INTERVAL = 5000;
  let timer = null;
  const [progress, setProgress] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [isCompleted, setCompletion] = useState(false);
  const id = uploadResponse && (uploadResponse.batch_sync_number || uploadResponse.id);
  const url = `${endpoint}/${id}`;

  useEffect(() => {
    if (id && !isCompleted) {
      timer = setTimeout(() => getUploadTracker(), POLL_INTERVAL);
    }
    return () => {
      clearTimeout(timer);
    };
  });

  function getUploadTracker() {
    function successHandler(response) {
      const { num_of_records_processed, num_of_records, num_of_records_processed_successfully } = response;
      const progressData = Number(((num_of_records_processed_successfully / num_of_records) * 100)?.toFixed(0));
      const isCompletedData = num_of_records === num_of_records_processed;
      const errorCountData = num_of_records - num_of_records_processed_successfully;
      setProgress(progressData);
      setCompletion(isCompletedData);
      setErrorCount(errorCountData);
    }

    function errorHandler(err) {
      console.error('there was an error', err);
    }

    get(url, successHandler, errorHandler);
  }

  return [progress, errorCount, isCompleted];
}

export default useUploadTracker;
