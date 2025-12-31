const fs = require('fs');

const talks = JSON.parse(fs.readFileSync('talks.json', 'utf-8'));
const template = fs.readFileSync('template.html', 'utf-8');
const style = fs.readFileSync('style.css', 'utf-8');
const script = fs.readFileSync('script.js', 'utf-8');

function formatTime(date) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function generateSchedule() {
    let scheduleHtml = '';
    let currentTime = new Date();
    currentTime.setHours(10, 0, 0, 0);

    talks.forEach((talk, index) => {
        const startTime = new Date(currentTime);
        const endTime = new Date(currentTime.getTime() + talk.duration * 60000);

        scheduleHtml += `
            <div class="talk" data-categories="${talk.categories.join(', ')}">
                <div class="time">${formatTime(startTime)} - ${formatTime(endTime)}</div>
                <div class="details">
                    <h2>${talk.title}</h2>
                    <div class="speakers">${talk.speakers.join(', ')}</div>
                    <p>${talk.description}</p>
                    <div class="categories">
                        ${talk.categories.map(cat => `<span class="category">${cat}</span>`).join('')}
                    </div>
                </div>
            </div>
        `;

        currentTime = new Date(endTime.getTime() + 10 * 60000); // 10 minute break

        if (index === 2) { // After 3rd talk, lunch break
            const lunchStartTime = new Date(currentTime.getTime() - 10 * 60000);
            const lunchEndTime = new Date(lunchStartTime.getTime() + 60 * 60000);
            scheduleHtml += `
                <div class="break">
                    <div class="time">${formatTime(lunchStartTime)} - ${formatTime(lunchEndTime)}</div>
                    <div class="details">
                        <h2>Lunch Break</h2>
                    </div>
                </div>
            `;
            currentTime = new Date(lunchEndTime.getTime());
        }
    });
    return scheduleHtml;
}

const schedule = generateSchedule();
let finalHtml = template.replace('<!-- SCHEDULE -->', schedule);
finalHtml = finalHtml.replace('<!-- STYLE -->', `<style>${style}</style>`);
finalHtml = finalHtml.replace('<!-- SCRIPT -->', `<script>${script}</script>`);

if (!fs.existsSync('dist')){
    fs.mkdirSync('dist');
}

fs.writeFileSync('dist/index.html', finalHtml, 'utf-8');

console.log('Successfully generated dist/index.html');
