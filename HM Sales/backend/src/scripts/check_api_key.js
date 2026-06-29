const API_KEY = 'AIzaSyAGmUGGQbtbPPhbnvBkxhzfmTbv6vz855Y';
const URL = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

async function check() {
    console.log('Checking API Key via REST...');
    try {
        const res = await fetch(URL);
        console.log('Status:', res.status, res.statusText);
        const data = await res.json();
        if (res.ok) {
            console.log('✅ Success! Models available:', data.models?.length);
            console.log('Available Models:');
            data.models.forEach(m => console.log(m.name));
            console.log('First model:', data.models?.[0]?.name);
        } else {
            console.error('❌ API Error:', JSON.stringify(data, null, 2));
        }
    } catch (e) {
        console.error('❌ Network/Fetch Error:', e);
    }
}

check();
