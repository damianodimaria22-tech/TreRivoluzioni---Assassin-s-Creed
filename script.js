document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('siteHeader');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    const cards = Array.from(document.querySelectorAll('.dossier-card'));
    const filters = Array.from(document.querySelectorAll('.filter'));
    const emptyState = document.querySelector('.empty-state');

    const modals = Array.from(document.querySelectorAll('.modal'));
    const openButtons = document.querySelectorAll('.open-dossier-btn');
    const closeButtons = document.querySelectorAll('.modal-close');
    const backdrops = document.querySelectorAll('.modal-backdrop');

    let activeFilter = 'all';

    // Header trasparente su hero -> avorio solido allo scroll
    const handleScrollHeader = () => {
        if (!header) return;
        header.classList.toggle('is-scrolled', window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScrollHeader, { passive: true });
    handleScrollHeader();

    // Menu mobile
    if (mobileMenuBtn && mobileDrawer) {
        mobileMenuBtn.addEventListener('click', () => {
            const isHidden = mobileDrawer.hidden;
            mobileDrawer.hidden = !isHidden;
            mobileMenuBtn.setAttribute('aria-expanded', String(isHidden));
        });

        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileDrawer.hidden = true;
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Animazioni editoriali allo scorrimento
    const revealItems = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );
        revealItems.forEach(el => observer.observe(el));
    } else {
        revealItems.forEach(el => el.classList.add('is-visible'));
    }

    // Gestione filtri cronologici
    const updateCardVisibility = () => {
        let visibleCount = 0;

        cards.forEach(card => {
            const matches = activeFilter === 'all' || card.dataset.period === activeFilter;

            if (matches) {
                card.hidden = false;
                card.classList.add('is-visible');
                visibleCount++;
            } else {
                card.hidden = true;
            }
        });

        if (emptyState) {
            emptyState.hidden = visibleCount !== 0;
        }
    };

    filters.forEach(button => {
        button.addEventListener('click', () => {
            activeFilter = button.dataset.filter;
            filters.forEach(btn => btn.classList.toggle('active', btn === button));
            updateCardVisibility();
        });
    });

    // Gestione apertura e chiusura modali
    const closeModal = (modal) => {
        if (!modal) return;
        modal.hidden = true;
        document.body.style.overflow = '';
    };

    const closeAllModals = () => {
        modals.forEach(m => closeModal(m));
    };

    const openModal = (modalId) => {
        const targetModal = document.getElementById(modalId);
        if (!targetModal) return;

        closeAllModals();
        targetModal.hidden = false;
        const panel = targetModal.querySelector('.modal-panel');
        if (panel) panel.scrollTop = 0;
        document.body.style.overflow = 'hidden';
    };

    openButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openModal(btn.getAttribute('data-modal'));
        });
    });

    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            closeModal(btn.closest('.modal'));
        });
    });

    backdrops.forEach(backdrop => {
        backdrop.addEventListener('click', () => {
            closeModal(backdrop.closest('.modal'));
        });
    });

    // Scorciatoie da tastiera: ESC, 1, 2, 3
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
            return;
        }

        if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

        if (e.key === '1') openModal('modalInglese');
        if (e.key === '2') openModal('modalAmericana');
        if (e.key === '3') openModal('modalIndustriale');
    });

    // Navigazione rapida nel footer
    document.querySelectorAll('[data-shortcut]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const num = link.getAttribute('data-shortcut');
            if (num === '1') openModal('modalInglese');
            if (num === '2') openModal('modalAmericana');
            if (num === '3') openModal('modalIndustriale');
        });
    });

    updateCardVisibility();
});
