import axios from 'axios';

const API_URL = '/api/marks';

const pdfExtractionService = {
  // Upload mark sheet PDF for processing
  uploadPDF: async (file, examType) => {
    const formData = new FormData();
    formData.append('markSheet', file);
    formData.append('examType', examType);
    
    try {
      const response = await axios.post(`${API_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error uploading PDF:', error);
      throw error;
    }
  },
  
  // Extract data from uploaded PDF
  extractData: async (fileId) => {
    try {
      const response = await axios.get(`${API_URL}/extract/${fileId}`);
      return response.data;
    } catch (error) {
      console.error('Error extracting data from PDF:', error);
      throw error;
    }
  },
  
  // Save marks to the database
  saveMarks: async (marks, examType) => {
    try {
      const response = await axios.post(`${API_URL}/save`, { marks, examType });
      return response.data;
    } catch (error) {
      console.error('Error saving marks:', error);
      throw error;
    }
  },
  
  // Get recent mark submissions
  getRecentSubmissions: async (limit = 10) => {
    try {
      const response = await axios.get(`${API_URL}/recent?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching recent submissions:', error);
      throw error;
    }
  },
  
  // Get marks by exam ID
  getMarksByExam: async (examId, classId = null) => {
    try {
      let url = `${API_URL}/by-exam/${examId}`;
      if (classId) {
        url += `?classId=${classId}`;
      }
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching marks by exam:', error);
      throw error;
    }
  }
};

export default pdfExtractionService;
