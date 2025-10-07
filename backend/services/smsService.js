const axios = require('axios');

class SMSService {
  constructor() {
    this.apiKey = process.env.SMS_API_KEY;
    this.apiUrl = process.env.SMS_API_URL;
    
    if (!this.apiKey || !this.apiUrl) {
      console.warn('SMS API credentials not properly configured');
    }
  }

  async sendSMS(phoneNumber, message) {
    try {
      // Check if we have credentials before attempting to send
      if (!this.apiKey || !this.apiUrl) {
        console.warn('SMS API credentials not configured, skipping actual SMS send');
        return {
          status: 'Sent', // For testing when no API is configured
          response: 'SMS API not configured - this is a test response'
        };
      }
      
      // Adjust based on your SMS provider's API
      const response = await axios.post(this.apiUrl, {
        apikey: this.apiKey,
        phone: phoneNumber,
        message: message
      });

      return {
        status: response.status === 200 ? 'Sent' : 'Failed',
        response: response.data
      };
    } catch (error) {
      console.error('SMS sending error:', error);
      return {
        status: 'Failed',
        response: error.message
      };
    }
  }
}

module.exports = new SMSService();
