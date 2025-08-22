import { app } from './firebaseConfig.js';
import { getFirestore, doc, onSnapshot } from 'https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js';

const db = getFirestore(app);

const loadingDiv = document.getElementById('loading');
const receiptDiv = document.getElementById('receipt');
const errorDiv = document.getElementById('error');
const downloadBtn = document.getElementById('downloadBtn');

const regIdElement = document.getElementById('regId');
const squadNameElement = document.getElementById('squadName');
const leaderNameElement = document.getElementById('leaderName');
const phoneElement = document.getElementById('phone');
const statusElement = document.getElementById('status');
const screenshotElement = document.getElementById('screenshot');

function generateCleanReceiptHTML(data, registrationId) {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Tournament Registration Receipt</title>
        </head>
        <body>
            <h2>Registration Receipt</h2>
            <p><b>Registration ID:</b> ${registrationId}</p>
            <p><b>Squad Name:</b> ${data.squadName}</p>
            <p><b>Leader Name:</b> ${data.leaderName}</p>
            <p><b>Phone:</b> ${data.phone}</p>
            <p><b>Status:</b> ${data.status}</p>
            <img src="${data.screenshot}" width="300">
        </body>
        </html>
    `;
}

function listenForStatusUpdates(registrationId) {
    const docRef = doc(db, 'registrations', registrationId);
    onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
            const data = docSnap.data();

            regIdElement.textContent = registrationId;
            squadNameElement.textContent = data.squadName;
            leaderNameElement.textContent = data.leaderName;
            phoneElement.textContent = data.phone;
            statusElement.textContent = data.status;
            screenshotElement.src = data.screenshot;

            if (data.status === 'Verified') {
                statusElement.classList.add('verified');
            } else {
                statusElement.classList.remove('verified');
            }

            loadingDiv.style.display = 'none';
            receiptDiv.style.display = 'block';

            downloadBtn.onclick = () => {
                const cleanHtml = generateCleanReceiptHTML(data, registrationId);
                const blob = new Blob([cleanHtml], { type: 'text/html' });
                const url = URL.createObjectURL(blob);

                const a = document.createElement('a');
                a.href = url;
                a.download = `tournament_receipt_${registrationId}.html`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            };
        } else {
            loadingDiv.style.display = 'none';
            errorDiv.style.display = 'block';
        }
    });
}

window.addEventListener('load', () => {
    const params = new URLSearchParams(window.location.search);
    const registrationId = params.get('id');

    if (registrationId) {
        listenForStatusUpdates(registrationId);
    } else {
        loadingDiv.style.display = 'none';
        errorDiv.style.display = 'block';
    }
});
