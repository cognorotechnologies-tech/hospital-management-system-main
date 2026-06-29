const API_KEY = 'AIzaSyCEq6_0i7uli4Bt5C0Q4UnQACPxd7QXZLo';
const TARGET_URL = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

async function check() {
    console.log('Checking API Key via REST...');
    try {
        const res = await fetch(TARGET_URL);
        console.log('Status:', res.status, res.statusText);
        const data = await res.json() as any;
        if (res.ok) {
            console.log('✅ Success! Models available:', data.models?.length);
            console.log('First model:', data.models?.[0]?.name);
        } else {
            console.error('❌ API Error:', JSON.stringify(data, null, 2));
        }
    } catch (e) {
        console.error('❌ Network/Fetch Error:', e);
    }
}

check();
