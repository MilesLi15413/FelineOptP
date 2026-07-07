async function recallFetch() {
    console.log('recallFetch called');


        const panel = document.getElementById('recalls_window');
    const list = document.getElementById('recalls_list');

    if(panel.style.display === 'block'){
        panel.style.display = 'none';
        return;
    }
    
const response = await fetch('/api/recalls');
    const data = await response.json();
    console.log('data received', data);

    panel.style.display = 'block'; 
    list.innerHTML = '';

   data.recalls.forEach(item => {
        console.log(item); // check if fdaPath exists

    const fdaUrl = item.fdaPath ? `https://www.fda.gov${item.fdaPath}` : null;
//builds the URL or sets it to null

        const card = document.createElement('div');
        card.classList.add('recall-card');
        card.innerHTML = `
            <h3>${item.brand}</h3>
            <p>${item.title}</p>
            <p>${item.reason}</p>
            <p>${item.date}</p>
${fdaUrl ? `<a class="recall-fda-link" href="${fdaUrl}" target="_blank" rel="noopener noreferrer">View FDA Recall Page</a>` : ''}        `;
        list.appendChild(card);
    });
}