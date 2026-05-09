export const storage = {
  getSettings() {
    const defaultSettings = {
      halfLifeHours: 5,
      dailyLimit: 400,
      safeSleepLimit: 50
    };
    try {
      const settings = localStorage.getItem('mycofinee_settings');
      return settings ? { ...defaultSettings, ...JSON.parse(settings) } : defaultSettings;
    } catch (e) {
      return defaultSettings;
    }
  },
  
  saveSettings(settings) {
    localStorage.setItem('mycofinee_settings', JSON.stringify(settings));
  },
  
  getAllRecords() {
    try {
      const records = localStorage.getItem('mycofinee_records_all');
      return records ? JSON.parse(records) : [];
    } catch (e) {
      return [];
    }
  },

  saveAllRecords(records) {
    localStorage.setItem('mycofinee_records_all', JSON.stringify(records));
  },
  
  getDailyRecords() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const records = this.getAllRecords();
    return records.filter(r => new Date(r.consumeTime) >= today.getTime());
  },
  
  addRecord(record) {
    const records = this.getAllRecords();
    records.push(record);
    this.saveAllRecords(records);
  },
  
  clearTodayRecords() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const records = this.getAllRecords();
    const updatedRecords = records.filter(r => new Date(r.consumeTime) < today.getTime());
    this.saveAllRecords(updatedRecords);
  },

  getHistoryGroupedByDate(days = 7) {
    const records = this.getAllRecords();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const historyMap = {};
    for (let i = 0; i < days; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      historyMap[dateStr] = {
        date: dateStr,
        records: [],
        total: 0,
        count: 0
      };
    }

    records.forEach(r => {
      const d = new Date(r.consumeTime);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (historyMap[dateStr]) {
        historyMap[dateStr].records.push(r);
        historyMap[dateStr].total += r.caffeineAmount;
        historyMap[dateStr].count += 1;
      }
    });

    return Object.values(historyMap).sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  getStats() {
    const history = this.getHistoryGroupedByDate(7);
    const weekTotal = history.reduce((sum, day) => sum + day.total, 0);
    const daysWithRecords = history.filter(day => day.total > 0).length;
    const averageDaily = daysWithRecords > 0 ? weekTotal / daysWithRecords : 0;
    
    return {
      weekTotal,
      averageDaily
    };
  }
};
