export const caffeineUtils = {
  getCurrentCaffeine(records, halfLifeHours = 5) {
    const now = new Date().getTime();
    let total = 0;
    
    for (const record of records) {
      const consumeTime = new Date(record.consumeTime).getTime();
      if (now >= consumeTime) {
        const hoursElapsed = (now - consumeTime) / (1000 * 60 * 60);
        // Exponential decay formula: current = initial * (0.5)^(elapsed / halfLife)
        const currentAmt = record.caffeineAmount * Math.pow(0.5, hoursElapsed / halfLifeHours);
        total += currentAmt;
      }
    }
    
    return Math.round(total);
  }
};
