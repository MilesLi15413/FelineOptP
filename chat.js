async function sendMessage() {
    const input = document.querySelector('.chat');
    const message = input.value;

    const messages = document.querySelector('.messages');

    const userBubble = document.createElement('div');
    userBubble.classList.add('user-bubble');
    userBubble.textContent = message;
    messages.appendChild(userBubble);


    input.value = '';

 const cattyping = document.createElement('div');
cattyping.id = 'typingcat';
messages.appendChild(cattyping);

const typingAnimation = lottie.loadAnimation({
    container: cattyping,
    renderer: 'svg',
    loop: true,
    autoplay: true,
    path: '/cattyping.json'
});

    const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message })
    });

    const data = await response.json();

    typingAnimation.destroy();
    cattyping.remove(); 

    const claudeBubble = document.createElement('div');
    claudeBubble.classList.add('claude-bubble');
claudeBubble.innerHTML = data.reply
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>')
    .replace(
        /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
        '<a href="$2" target="_blank">$1</a>'
    );
    messages.appendChild(claudeBubble);
    
const catRocketDisplay = messages.querySelectorAll('.claude-bubble, .user-bubble').length;
    const catRocket = document.getElementById('catrocket');
    catRocket.style.display = catRocketDisplay === 0 ? 'block' : 'none';
}



const input = document.querySelector('.chat');
input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
});