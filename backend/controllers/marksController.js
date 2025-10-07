const pool = require('../config/db');
const pdfParse = require('pdf-parse');
const fs = require('fs');

exports.uploadMarks = async (req, res) => {
    res.status(200).json({ success: true, fileId: req.file.filename });
};

exports.extractMarks = async (req, res) => {
    try {
        const { fileId } = req.params;
        const filePath = `./uploads/${fileId}`;

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ success: false, message: 'File not found' });
        }

        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdfParse(dataBuffer);

        // Basic extraction logic (needs to be improved based on PDF structure)
        const marks = [];
        const lines = data.text.split('\n');
        let marksData = [];

        for (const line of lines) {
            const columns = line.split(/\s+/);
            if (columns.length >= 5) {
                marksData.push(columns);
            }
        }

        res.status(200).json({ success: true, marks: marksData });
    } catch (error) {
        console.error('Error extracting marks:', error);
        res.status(500).json({ success: false, message: 'Error extracting marks' });
    }
};

exports.saveMarks = async (req, res) => {
    res.status(200).json({ success: true, message: 'Marks saved successfully' });
};

exports.getRecentSubmissions = async (req, res) => {
    res.status(200).json({ success: true, marks: [] });
};

exports.getMarksByExam = async (req, res) => {
    res.status(200).json({ success: true, marks: [], examInfo: {} });
};

