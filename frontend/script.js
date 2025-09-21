// script.js for frontend AJAX calls

document.addEventListener('DOMContentLoaded', function() {
    // Registration form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const govtId = document.getElementById('govtId').value;
            const itinerary = document.getElementById('itinerary').value;
            const emergencyContact = document.getElementById('emergencyContact').value;
            try {
                const res = await fetch('http://localhost:3000/registerTourist', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, govtId, itinerary, emergencyContact })
                });
                const data = await res.json();
                if (data.touristId) {
                    document.getElementById('result').innerHTML = `<div class='alert alert-success'>Tourist ID generated!</div><b>Tourist ID:</b> ${data.touristId}<br><b>Signature:</b> ${data.signature}`;
                } else {
                    document.getElementById('result').innerHTML = `<div class='alert alert-danger'>Error generating Tourist ID.</div>`;
                }
            } catch (err) {
                document.getElementById('result').innerHTML = `<div class='alert alert-danger'>Server error. Please try again.</div>`;
            }
        });
    }
    // Verification form
    const verifyForm = document.getElementById('verifyForm');
    if (verifyForm) {
        verifyForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const touristId = document.getElementById('touristId').value;
            try {
                const res = await fetch(`http://localhost:3000/verifyTourist/${touristId}`);
                const data = await res.json();
                if (data.error) {
                    document.getElementById('verifyResult').innerHTML = `<div class='alert alert-danger'>${data.error}</div>`;
                } else {
                    document.getElementById('verifyResult').innerHTML = `<div class='alert alert-success'>Tourist ID verified!</div><b>Itinerary:</b> ${data.itinerary}`;
                }
            } catch (err) {
                document.getElementById('verifyResult').innerHTML = `<div class='alert alert-danger'>Server error. Please try again.</div>`;
            }
        });
    }
});
