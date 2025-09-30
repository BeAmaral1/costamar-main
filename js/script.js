// Otimizações de performance
let ticking = false;
let lastScrollY = 0;

// Throttle function para otimizar eventos de scroll
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}


// Navbar otimizada com throttle
function alterarCorNavbar() {
    if (!ticking) {
        requestAnimationFrame(() => {
            const navbar = document.querySelector('nav');
            const header = document.querySelector('header');
            const scrollY = window.scrollY;
            
            // Calcula a altura do header
            const headerHeight = header ? header.offsetHeight : window.innerHeight;
            
            // Adiciona classe quando sair da área do header (imagem principal)
            if (scrollY > headerHeight - 100) {
                navbar.classList.add('navbar-solida');
            } else {
                navbar.classList.remove('navbar-solida');
            }
            
            lastScrollY = scrollY;
            ticking = false;
        });
        ticking = true;
    }
}

// Event listener otimizado
window.addEventListener('scroll', throttle(alterarCorNavbar, 16));


// Carrossel de avaliações otimizado
class CarrosselAvaliacoes {
    constructor() {
        this.clientes = document.querySelectorAll('.cliente');
        this.clienteAtual = 0;
        this.autoPlayInterval = null;
        this.init();
    }
    
    init() {
        if (this.clientes.length === 0) return;
        
        this.mostrarSlide(this.clienteAtual);
        this.bindEvents();
        this.startAutoPlay();
    }
    
    mostrarSlide(index) {
        this.clientes.forEach((cliente, i) => {
            cliente.style.display = i === index ? 'block' : 'none';
            cliente.style.opacity = i === index ? '1' : '0';
        });
    }
    
    proximo() {
        this.clienteAtual = (this.clienteAtual + 1) % this.clientes.length;
        this.mostrarSlide(this.clienteAtual);
    }
    
    anterior() {
        this.clienteAtual = (this.clienteAtual - 1 + this.clientes.length) % this.clientes.length;
        this.mostrarSlide(this.clienteAtual);
    }
    
    bindEvents() {
        const btnAnterior = document.querySelector('.anterior');
        const btnProximo = document.querySelector('.proximo');
        
        if (btnAnterior) {
            btnAnterior.addEventListener('click', () => {
                this.anterior();
                this.resetAutoPlay();
            });
        }
        
        if (btnProximo) {
            btnProximo.addEventListener('click', () => {
                this.proximo();
                this.resetAutoPlay();
            });
        }
    }
    
    startAutoPlay() {
        this.autoPlayInterval = setInterval(() => {
            this.proximo();
        }, 5000);
    }
    
    resetAutoPlay() {
        clearInterval(this.autoPlayInterval);
        this.startAutoPlay();
    }
}

// Inicializa o carrossel quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    new CarrosselAvaliacoes();
});


// Controle de vídeo otimizado
function abrirEmTelaCheia() {
    const video = document.getElementById('video');
    if (!video) return;

    // Função para entrar em tela cheia
    const requestFullscreen = () => {
        if (video.requestFullscreen) {
            return video.requestFullscreen();
        } else if (video.mozRequestFullScreen) {
            return video.mozRequestFullScreen();
        } else if (video.webkitRequestFullscreen) {
            return video.webkitRequestFullscreen();
        } else if (video.msRequestFullscreen) {
            return video.msRequestFullscreen();
        }
        return Promise.reject('Fullscreen not supported');
    };

    // Executa fullscreen e play
    requestFullscreen()
        .then(() => {
            return video.play();
        })
        .catch(error => {
            console.log('Erro ao abrir vídeo em tela cheia:', error);
            // Fallback: apenas reproduz o vídeo
            video.play().catch(playError => {
                console.log('Erro ao reproduzir vídeo:', playError);
            });
        });
}

// Lazy loading para vídeo
document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('video');
    if (video && 'IntersectionObserver' in window) {
        const videoObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    video.load(); // Carrega o vídeo quando visível
                    videoObserver.unobserve(video);
                }
            });
        });
        videoObserver.observe(video);
    }
});


// Back to top otimizado
class BackToTop {
    constructor() {
        this.button = document.getElementById('back-to-top');
        this.threshold = 300;
        this.init();
    }
    
    init() {
        if (!this.button) return;
        
        this.bindEvents();
    }
    
    bindEvents() {
        // Usa o mesmo throttle do navbar
        window.addEventListener('scroll', throttle(() => {
            this.toggleVisibility();
        }, 16));
        
        this.button.addEventListener('click', (e) => {
            e.preventDefault();
            this.scrollToTop();
        });
    }
    
    toggleVisibility() {
        if (window.scrollY > this.threshold) {
            this.button.classList.add('show');
        } else {
            this.button.classList.remove('show');
        }
    }
    
    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
}

// Inicializa back to top
document.addEventListener('DOMContentLoaded', () => {
    new BackToTop();
});

// Expandir/recolher texto otimizado
class ExpandirTexto {
    constructor() {
        this.container = document.querySelector('.info-passeio');
        this.button = document.getElementById('btn-vermais');
        this.init();
    }
    
    init() {
        if (!this.container || !this.button) return;
        
        this.bindEvents();
    }
    
    bindEvents() {
        this.button.addEventListener('click', () => {
            this.toggle();
        });
    }
    
    toggle() {
        const isExpanded = this.container.classList.contains('expanded');
        
        this.container.classList.toggle('expanded');
        this.button.textContent = isExpanded ? 'Ver mais' : 'Ver menos';
        
        // Adiciona animação suave
        this.button.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.button.style.transform = 'scale(1)';
        }, 150);
    }
}

// Inicializa expandir texto
document.addEventListener('DOMContentLoaded', () => {
    new ExpandirTexto();
});



// Carrossel de imagens otimizado
class CarrosselImagens {
    constructor() {
        this.track = document.querySelector('.carousel-track');
        this.slides = [];
        this.currentIndex = 0;
        this.slideWidth = 0;
        this.interval = null;
        this.isPlaying = false;
        this.init();
    }
    
    init() {
        if (!this.track) return;
        
        this.slides = Array.from(this.track.children);
        if (this.slides.length === 0) return;
        
        this.calculateDimensions();
        this.bindEvents();
        this.startAutoPlay();
    }
    
    calculateDimensions() {
        // Usa ResizeObserver para recalcular dimensões
        if (window.ResizeObserver) {
            const resizeObserver = new ResizeObserver(() => {
                this.slideWidth = this.slides[0]?.getBoundingClientRect().width || 0;
            });
            resizeObserver.observe(this.track);
        } else {
            // Fallback para navegadores sem ResizeObserver
            this.slideWidth = this.slides[0]?.getBoundingClientRect().width || 0;
            window.addEventListener('resize', throttle(() => {
                this.slideWidth = this.slides[0]?.getBoundingClientRect().width || 0;
            }, 250));
        }
    }
    
    moveToNextSlide() {
        if (this.slides.length === 0) return;
        
        this.currentIndex = (this.currentIndex + 1) % this.slides.length;
        this.updatePosition();
    }
    
    updatePosition() {
        const translateX = -this.currentIndex * this.slideWidth;
        this.track.style.transform = `translateX(${translateX}px)`;
    }
    
    startAutoPlay() {
        if (this.isPlaying) return;
        
        this.interval = setInterval(() => {
            this.moveToNextSlide();
        }, 3000);
        
        this.isPlaying = true;
    }
    
    stopAutoPlay() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
            this.isPlaying = false;
        }
    }
    
    bindEvents() {
        // Pausa o autoplay quando o usuário interage
        this.track.addEventListener('mouseenter', () => {
            this.stopAutoPlay();
        });
        
        this.track.addEventListener('mouseleave', () => {
            this.startAutoPlay();
        });
        
        // Pausa quando a aba não está visível
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.stopAutoPlay();
            } else {
                this.startAutoPlay();
            }
        });
    }
}

// Inicializa carrossel de imagens
document.addEventListener('DOMContentLoaded', () => {
    new CarrosselImagens();
});

// Intersection Observer para animações
class AnimacaoScroll {
    constructor() {
        this.init();
    }
    
    init() {
        if (!window.IntersectionObserver) return;
        
        const options = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate');
                }
            });
        }, options);
        
        // Adiciona classe aos elementos que devem ser animados
        const elementos = document.querySelectorAll('.passeios, .destinos, .avaliacoes, .card-destino');
        elementos.forEach(el => {
            el.classList.add('animate-on-scroll');
            this.observer.observe(el);
        });
    }
}

// Inicializa animações de scroll
document.addEventListener('DOMContentLoaded', () => {
    new AnimacaoScroll();
});

// Otimizações gerais de performance
document.addEventListener('DOMContentLoaded', () => {
    // Preload de imagens críticas
    const criticalImages = [
        'img/logo.png',
        'img/praia22.jpg'
    ];
    
    criticalImages.forEach(src => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = src;
        document.head.appendChild(link);
    });
    
    // Lazy loading para imagens não críticas
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                        imageObserver.unobserve(img);
                    }
                }
            });
        });
        
        // Aplica lazy loading em imagens com data-src
        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
    
    // Otimização de formulários
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            // Adiciona loading state
            const submitBtn = form.querySelector('button[type="submit"], button:not([type])');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Enviando...';
            }
        });
    });
});

// Service Worker para cache (se suportado)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Registra service worker apenas em produção
        if (location.protocol === 'https:' || location.hostname === 'localhost') {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('SW registrado:', registration);
                })
                .catch(error => {
                    console.log('SW falhou:', error);
                });
        }
    });
}
