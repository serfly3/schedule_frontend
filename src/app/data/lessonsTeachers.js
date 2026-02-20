let teachersSchedule = [];

if (typeof window !== 'undefined') {
    const storedSchedule = localStorage.getItem('teachersSchedule');
    teachersSchedule = storedSchedule ? JSON.parse(storedSchedule) : [];
}

export const setTeachersSchedule = (data) => {
    teachersSchedule = data;
    if (typeof window !== 'undefined') {
        if (data.length === 0) {
            localStorage.removeItem('teachersSchedule');
        } else {
            localStorage.setItem('teachersSchedule', JSON.stringify(data)); 
        }
    }
};

export const getTeachersSchedule = () => {
    return teachersSchedule;
};
