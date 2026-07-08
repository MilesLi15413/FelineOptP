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
  ${fdaUrl ? `<a class="recall-fda-link" href="${fdaUrl}" target="_blank" rel="noopener noreferrer">View FDA Recall Page</a>` : ''}

    <button class="recall-expand-btn" onclick="toggleImages(this, '${item.fdaPath}')">▼ Show Images</button>
    <button class="ask_this" onclick="askThis('${item.brand}','${item.title}','${item.reason}')">Ask About </button>
    <div class="recall-images" style="display:none;gap:8px;flex-wrap:wrap;"></div>
`;      
list.appendChild(card);
    });


    
}
function toggleImages(btn, fdaPath) { // btn = the button element clicked, fdapath = fda recall path for specific item
    const imagesDiv = btn.nextElementSibling;
    if (imagesDiv.style.display === 'none') {
        btn.textContent = '▲ Hide Images';
        imagesDiv.style.display = 'flex';
        
        // only load if not already loaded
        if (imagesDiv.innerHTML === '') {
            imagesDiv.innerHTML = '<p>Loading...</p>';
            fetch(`/api/recall-image?path=${encodeURIComponent(fdaPath)}`)
                .then(r => r.json())
                .then(data => {
                    if (data.images && data.images.length > 0) {
                        imagesDiv.innerHTML = data.images.map(src =>
                            `<img src="${src}" style="width:80px;height:80px;object-fit:cover;border-radius:8px;cursor:pointer;" onclick="zoomImages('${src}')"/>`
                        ).join('');


                    } else {
                        imagesDiv.innerHTML = '<p>No images available</p>';
                    }
                });
        }
    } else {
        btn.textContent = '▼ Show Images';
        imagesDiv.style.display = 'none';
    }
}

function zoomImages(src){
    const modal = document.getElementById('image_modal_container');
    const modalImg = document.getElementById('modal_img');
    modalImg.src = src;
    modal.style.display = 'flex';
}

function closeModal() {
    document.getElementById('image_modal_container').style.display = 'none';
}

function askThis(brand, title, reason){
    
    const template = `Why did ${brand} ${title} product get recalled and is ${reason} harmful to my animals`;
    const ask = document.querySelector('.chat');
    ask.value = template; 


}