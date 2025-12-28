export const isDateInRange = (dateStr, range) => {
    if (!range || !range.start || !range.end) return true;

    // Convert DD.MM.YYYY to Date object (start of day)
    const [day, month, year] = dateStr.split('.').map(Number);
    const targetDate = new Date(year, month - 1, day);
    targetDate.setHours(0, 0, 0, 0);

    // Convert range strings to Date objects
    // range.start/end are "YYYY-MM-DDTHH:mm"
    const startDate = new Date(range.start);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(range.end);
    endDate.setHours(23, 59, 59, 999);

    return targetDate >= startDate && targetDate <= endDate;
};

export const getDayDifference = (range) => {
    if (!range || !range.start || !range.end) return 0;

    const start = new Date(range.start);
    start.setHours(0, 0, 0, 0);

    const end = new Date(range.end);
    end.setHours(0, 0, 0, 0);

    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
};
