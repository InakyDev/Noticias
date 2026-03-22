// API de noticias
const API_KEY = '183ce0e5ac2d50efe38272b90a396515';

// Usar un proxy CORS para evitar el bloqueo
const PROXY_URL = 'https://api.allorigins.win/raw?url=';
const API_URL = `https://gnews.io/api/v4/search?q=tecnologia&lang=es&country=mx&max=10&apikey=${API_KEY}`;

// URL final con proxy
const FULL_URL = `${PROXY_URL}${encodeURIComponent(API_URL)}`;

// Elementos del DOM
const newsContainer = document.getElementById('newsContainer');
const refreshBtn = document.getElementById('refreshBtn');

// Función para cargar noticias
async function loadNews() {
    newsContainer.innerHTML = '<div style="text-align: center; padding: 2rem;">🔄 Cargando noticias...</div>';

    try {
        console.log('⏳ Intentando conectar a través del proxy...');

        const response = await fetch(FULL_URL);

        console.log('📡 Respuesta recibida. Status:', response.status);

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status} - ${response.statusText}`);
        }

        const data = await response.json();
        console.log('📦 Datos recibidos:', data);

        // Verificar si hay un mensaje de error en la respuesta
        if (data.errors) {
            throw new Error(`API Error: ${JSON.stringify(data.errors)}`);
        }

        if (!data.articles || data.articles.length === 0) {
            newsContainer.innerHTML = '<div class="error">📭 No hay noticias disponibles en este momento.</div>';
            return;
        }

        displayNews(data.articles);

    } catch (error) {
        console.error('❌ Error detallado:', error);
        newsContainer.innerHTML = `
            <div class="error">
                <p>❌ ${error.message}</p>
                <button onclick="loadNews()" style="margin-top: 1rem; padding: 0.5rem 1rem; background: #f97316; color: white; border: none; border-radius: 5px; cursor: pointer;">🔄 Intentar de nuevo</button>
            </div>
        `;
    }
}

// Función para mostrar noticias en el DOM
function displayNews(articles) {
    newsContainer.innerHTML = '';

    articles.forEach(article => {
        const card = document.createElement('div');
        card.classList.add('news-card');

        const imageUrl = article.image && article.image !== ''
            ? article.image
            : 'https://via.placeholder.com/300x180?text=Sin+imagen';

        const description = article.description
            ? (article.description.length > 150
                ? article.description.substring(0, 150) + '...'
                : article.description)
            : 'Descripción no disponible.';

        const publishDate = article.publishedAt
            ? new Date(article.publishedAt).toLocaleString('es-MX')
            : 'Fecha no disponible';

        card.innerHTML = `
            <img src="${imageUrl}" alt="Imagen de la noticia" onerror="this.src='https://via.placeholder.com/300x180?text=Imagen+no+disponible'">
            <div class="content">
                <h3 class="news-title">${escapeHtml(article.title) || 'Sin título'}</h3>
                <p>${escapeHtml(description)}</p>
                <small>📰 ${escapeHtml(article.source?.name || 'Fuente desconocida')} | 📅 ${publishDate}</small>
            </div>
        `;

        const titleElement = card.querySelector('.news-title');
        titleElement.addEventListener('click', () => {
            if (article.url) {
                window.open(article.url, '_blank');
            }
        });

        newsContainer.appendChild(card);
    });
}

// Función para evitar inyección de código malicioso
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Refrescar noticias
refreshBtn.addEventListener('click', () => {
    console.log('🔄 Refrescando noticias...');
    loadNews();
});

// Cargar noticias al iniciar
loadNews();