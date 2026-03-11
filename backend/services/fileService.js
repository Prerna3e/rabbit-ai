const fs = require('fs');
const csv = require('csv-parser');
const xlsx = require('xlsx');

const processFile = (filePath, mimetype) => {
    return new Promise((resolve, reject) => {
        try {
            if (mimetype === 'text/csv' || filePath.endsWith('.csv')) {
                const results = [];
                fs.createReadStream(filePath)
                    .pipe(csv())
                    .on('data', (data) => results.push(data))
                    .on('end', () => resolve(results))
                    .on('error', (err) => reject(err));
            } else if (mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || filePath.endsWith('.xlsx')) {
                const workbook = xlsx.readFile(filePath);
                const sheetName = workbook.SheetNames[0];
                const sheetData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
                resolve(sheetData);
            } else {
                reject(new Error('Unsupported file type'));
            }
        } catch (err) {
            reject(err);
        }
    });
};

module.exports = { processFile };
