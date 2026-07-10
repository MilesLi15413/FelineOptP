let typingAnimation = null;
let rocketAnimation = null;

function artistCredit(){
    const box = document.querySelector('.artist_window');
    const typingCat = document.createElement('div');
    typingCat.classList.add('anim-box');

    if(box.style.display === 'flex'){
        box.style.display = 'none';
        typingAnimation.destroy();
        rocketAnimation.destroy();
            box.innerHTML = '';   

        return; 
    }
    box.appendChild(typingCat);

    box.style.display = 'flex';

    typingAnimation = lottie.loadAnimation({
        container: typingCat,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: '/cattyping.json'
    });

    const rocketCat = document.createElement('div');
    rocketCat.classList.add('anim-box');

    box.appendChild(rocketCat);

    rocketAnimation = lottie.loadAnimation({
        container: rocketCat,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: '/catrocket.json'
    });
}