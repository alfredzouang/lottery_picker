import XLSX from 'xlsx';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const departments = ['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'HR', 'Finance'];
const firstNames = ['Alice', 'Bob', 'Charlie', 'David', 'Eve', 'Frank', 'Grace', 'Henry', 'Ivy', 'Jack', 'Kate', 'Liam', 'Mia', 'Noah', 'Olivia', 'Peter', 'Quinn', 'Ryan', 'Sophia', 'Tom'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];

const generateParticipants = (count) => {
    const participants = [];
    for (let i = 0; i < count; i++) {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const dept = departments[Math.floor(Math.random() * departments.length)];

        participants.push({
            'Name': `${firstName} ${lastName}`,
            'Department': dept,
            'Avatar': `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName}${lastName}` // Random avatar URL
        });
    }
    return participants;
};

const data = generateParticipants(50);
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.json_to_sheet(data);
XLSX.utils.book_append_sheet(wb, ws, 'Participants');

const outputPath = path.join(__dirname, '../test_participants.xlsx');
XLSX.writeFile(wb, outputPath);

console.log(`Generated ${data.length} participants in ${outputPath}`);
