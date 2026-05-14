document.addEventListener('DOMContentLoaded', () => {
    // Initialize Groq Engine with User's API Key
    const API_KEY = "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";
    const engine = new window.GroqEngine(API_KEY);
    
    // DOM Elements
    const chatForm = document.getElementById('chatForm'); // Note: index.html has no form anymore, using container
    const userInput = document.getElementById('userInput');
    const chatMessages = document.getElementById('chatMessages');
    const resetBtn = document.getElementById('resetBtn');
    const sendBtn = document.getElementById('sendBtn');
    const newChatBtn = document.getElementById('newChatBtn');

    // Auto-resize textarea
    userInput.addEventListener('input', () => {
        userInput.style.height = 'auto';
        userInput.style.height = (userInput.scrollHeight) + 'px';
        sendBtn.disabled = !userInput.value.trim();
    });

    // Handle Enter key for submission (Shift+Enter for new line)
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmission();
        }
    });

    // Send Button Click
    sendBtn.addEventListener('click', handleSubmission);
    sendBtn.disabled = true;

    // Handle Reset / New Chat
    const resetChat = () => {
        chatMessages.innerHTML = `
            <div class="message-wrapper bot">
                <div class="message">
                    <div class="avatar">AI</div>
                    <div class="content">
                        <div class="text-content">Hi! I'm your FindQuick assistant. I can help you find products, check availability, and summarize reviews. What's on your mind?</div>
                    </div>
                </div>
            </div>
        `;
        engine.resetState();
        userInput.value = '';
        userInput.style.height = 'auto';
        sendBtn.disabled = true;
    };

    resetBtn.addEventListener('click', resetChat);
    if (newChatBtn) newChatBtn.addEventListener('click', resetChat);

    function handleSubmission() {
        const text = userInput.value.trim();
        if (!text) return;

        // Add user message
        appendMessage('user', text);
        userInput.value = '';
        userInput.style.height = 'auto';
        sendBtn.disabled = true;

        // Show typing indicator
        const typingId = showTypingIndicator();

        // Process query
        engine.processQuery(text).then(response => {
            removeTypingIndicator(typingId);
            renderResponse(response);
        });
    }

    function appendMessage(sender, text) {
        const wrapper = document.createElement('div');
        wrapper.className = `message-wrapper ${sender}`;
        
        const avatar = sender === 'user' ? 'U' : 'AI';
        
        wrapper.innerHTML = `
            <div class="message">
                <div class="avatar">${avatar}</div>
                <div class="content">
                    <div class="text-content">${text}</div>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(wrapper);
        scrollToBottom();
    }

    function showTypingIndicator() {
        const id = 'typing-' + Date.now();
        const wrapper = document.createElement('div');
        wrapper.className = 'message-wrapper bot';
        wrapper.id = id;
        wrapper.innerHTML = `
            <div class="message">
                <div class="avatar">AI</div>
                <div class="content">
                    <div class="typing-indicator">
                        <span></span><span></span><span></span>
                    </div>
                </div>
            </div>
        `;
        chatMessages.appendChild(wrapper);
        scrollToBottom();
        return id;
    }

    function removeTypingIndicator(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    function renderResponse(response) {
        const wrapper = document.createElement('div');
        wrapper.className = `message-wrapper bot`;
        
        let contentHtml = `<div class="message">
            <div class="avatar">AI</div>
            <div class="content">`;
        
        // Add introductory text
        if (response.message) {
            contentHtml += `<div class="text-content" style="margin-bottom: ${response.data ? '10px' : '0'};">${response.message}</div>`;
        }

        // Render Web Search Results (SearchGPT Style Cards)
        if (response.type === 'web_search' && response.data) {
            contentHtml += `<div class="store-list">`;
            response.data.forEach(item => {
                const formattedPrice = new Intl.NumberFormat('en-IN', {
                    style: 'currency',
                    currency: 'INR',
                    maximumFractionDigits: 0
                }).format(item.price);

                const sourceLetter = item.website ? item.website.charAt(0).toUpperCase() : 'S';

                contentHtml += `
                    <a href="${item.url}" target="_blank" class="store-item">
                        <div class="card-image-container">
                            <img src="${item.productImage}" alt="${item.productName}" onerror="this.src='https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=300&q=80'">
                        </div>
                        <div class="card-body">
                            <div class="card-source">
                                <span class="source-icon">${sourceLetter}</span>
                                <span>${item.website || item.websiteDomain}</span>
                            </div>
                            <div class="card-title">${item.productName}</div>
                            <div class="card-price-row">
                                <div class="card-price">${formattedPrice}</div>
                                <div class="card-rating">★ ${item.rating || '4.5'}</div>
                            </div>
                        </div>
                        <div class="card-footer">
                            <span>${item.delivery || 'Free Delivery'}</span>
                            <span class="buy-now-btn">Buy Now ↗</span>
                        </div>
                    </a>
                `;
            });
            contentHtml += `</div>`;
        }

        contentHtml += `</div></div>`;
        wrapper.innerHTML = contentHtml;
        
        chatMessages.appendChild(wrapper);
        scrollToBottom();
    }

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
});
