let callsSchedule = [];

export const setCalls = (data) => {
  callsSchedule = data;
  if (typeof window !== 'undefined') {
    localStorage.setItem('callsSchedule', JSON.stringify(data)); 
  }
};

export const getCalls = () => {
  return callsSchedule;
};
