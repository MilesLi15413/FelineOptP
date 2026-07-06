async function recallFetch() {
    const response = await fetch('/api/recalls');
    const data = await response.json();
    
    const panel = document.getElementById('recalls_window');
    const list = document.getElementById('recalls_list');

    panel.style.display = 'block';
    list.innerHTML = '';

   data.recalls.forEach(item => {
        const card = document.createElement('div');
        card.classList.add('recall-card');
        card.innerHTML = `
            <h3>${item.brand}</h3>
            <p>${item.title}</p>
            <p>${item.reason}</p>
            <p>${item.date}</p>
        `;
        list.appendChild(card);
    });
}