class CircuitBreaker {

  constructor(name) {
    this.name = name;
    this.state = "CLOSED";
    this.failureCount = 0;
    this.successCount = 0;
    this.requestWindow = [];
    this.lastFailureTime = null;
  }

  async execute(action) {

    if (this.state === "OPEN") {
      if (Date.now() - this.lastFailureTime > 30000) {
        this.state = "HALF_OPEN";
        this.successCount = 0;
      } else {
        throw new Error("Circuit OPEN");
      }
    }

    try {
      const result = await action();

      this.recordResult(true);
    if (this.state === "CLOSED") {
    this.failureCount = 0;
  }

      if (this.state === "HALF_OPEN") {
        this.successCount++;
        if (this.successCount >= 3) {
          this.state = "CLOSED";
          this.failureCount = 0;
        }
      }

      return result;

    } catch (err) {

      this.recordResult(false);
      this.failureCount++;
      this.lastFailureTime = Date.now();

      if (this.failureCount >= 5 || this.failureRateExceeded()) {
        this.state = "OPEN";
      }

      throw err;
    }
  }

  recordResult(success) {
    this.requestWindow.push(success);
    if (this.requestWindow.length > 10) {
      this.requestWindow.shift();
    }
  }

  failureRateExceeded() {
    if (this.requestWindow.length < 10) return false;
    const failures = this.requestWindow.filter(x => !x).length;
    return failures >= 5;
  }

  getMetrics() {
    return {
      state: this.state,
      failureCount: this.failureCount,
      window: this.requestWindow
    };
  }
}

module.exports = CircuitBreaker;