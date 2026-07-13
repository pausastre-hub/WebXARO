/**
 * Xaro Pinto Real Estate - Main JavaScript File
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // 1. STICKY HEADER SCROLL EFFECT
    // ==========================================================================
    const header = document.querySelector('.main-header');
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check in case page is loaded scrolled down

    // ==========================================================================
    // 2. MOBILE MENU DRAWER
    // ==========================================================================
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when a link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // ==========================================================================
    // 3. ACTIVE NAVIGATION LINK ON SCROLL (IntersectionObserver)
    // ==========================================================================
    const sections = document.querySelectorAll('section[id]');
    
    const observerOptions = {
        root: null,
        rootMargin: '-30% 0px -60% 0px', // Triggers when section occupies central area of screen
        threshold: 0
    };
    
    const observerCallback = (entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    };
    
    const sectionObserver = new IntersectionObserver(observerCallback, observerOptions);
    sections.forEach(section => sectionObserver.observe(section));

    // ==========================================================================
    // 4. STATS ANIMATED COUNTER
    // ==========================================================================
    const statsSection = document.querySelector('.stats-section');
    const statNumbers = document.querySelectorAll('.stat-number');
    let animatedStats = false;
    
    const startCounting = () => {
        statNumbers.forEach(stat => {
            const numEl = stat.querySelector('.number') || stat;
            const target = parseInt(stat.getAttribute('data-target'), 10);
            const duration = 2000; // 2 seconds
            const stepTime = Math.max(Math.floor(duration / target), 15);
            let current = 0;
            
            const timer = setInterval(() => {
                current += Math.ceil(target / (duration / stepTime));
                if (current >= target) {
                    numEl.textContent = target;
                    clearInterval(timer);
                } else {
                    numEl.textContent = current;
                }
            }, stepTime);
        });
    };
    
    if (statsSection && statNumbers.length > 0) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !animatedStats) {
                    startCounting();
                    animatedStats = true;
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        
        statsObserver.observe(statsSection);
    }

    // ==========================================================================
    // 6. PROPERTY PORTFOLIO FILTER & ADVANCED SEARCH
    // ==========================================================================
    const filterBtns = document.querySelectorAll('.filter-btn');
    const propertyCards = document.querySelectorAll('.property-card');
    const btnSearch = document.getElementById('btn-search-properties');
    
    if (propertyCards.length > 0) {
        let currentCategory = 'all';

        const filterProperties = () => {
            const searchText = document.getElementById('search-text') ? document.getElementById('search-text').value.toLowerCase().trim() : '';
            const searchLocation = document.getElementById('search-location') ? document.getElementById('search-location').value.toLowerCase().trim() : '';
            const minBeds = document.getElementById('search-beds') ? parseInt(document.getElementById('search-beds').value, 10) : 0;
            const minBaths = document.getElementById('search-baths') ? parseInt(document.getElementById('search-baths').value, 10) : 0;
            const maxPrice = document.getElementById('search-price-max') ? parseInt(document.getElementById('search-price-max').value, 10) : 9999999;
            
            let visibleCount = 0;

            propertyCards.forEach(card => {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.9) translateY(10px)';
                
                setTimeout(() => {
                    const category = card.getAttribute('data-category');
                    
                    // Extracts
                    const title = card.querySelector('.property-title') ? card.querySelector('.property-title').textContent.toLowerCase() : '';
                    const desc = card.querySelector('.property-desc') ? card.querySelector('.property-desc').textContent.toLowerCase() : '';
                    const location = card.querySelector('.property-location') ? card.querySelector('.property-location').textContent.toLowerCase() : '';
                    const ref = card.querySelector('.property-ref') ? card.querySelector('.property-ref').textContent.toLowerCase() : '';
                    
                    const priceStr = card.querySelector('.property-price') ? card.querySelector('.property-price').textContent : '0';
                    const priceVal = parseInt(priceStr.replace(/[^0-9]/g, ''), 10) || 0;
                    
                    let bedsVal = 0;
                    let bathsVal = 0;
                    const specs = card.querySelectorAll('.property-specs span');
                    specs.forEach(s => {
                        if (s.textContent.includes('Hab')) {
                            bedsVal = parseInt(s.textContent, 10) || 0;
                        }
                        if (s.textContent.includes('Baño')) {
                            bathsVal = parseInt(s.textContent, 10) || 0;
                        }
                    });

                    // Evaluate conditions
                    const matchCategory = (currentCategory === 'all' || category === currentCategory);
                    const matchText = searchText === '' || title.includes(searchText) || desc.includes(searchText) || location.includes(searchText) || ref.includes(searchText);
                    const matchLocation = searchLocation === '' || location.includes(searchLocation);
                    const matchBeds = bedsVal >= minBeds;
                    const matchBaths = bathsVal >= minBaths;
                    const matchPrice = priceVal <= maxPrice;

                    if (matchCategory && matchText && matchLocation && matchBeds && matchBaths && matchPrice) {
                        card.classList.remove('hidden');
                        card.style.display = 'flex'; // Ensure it acts correctly in grid if hidden class uses display none
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = '';
                        }, 50);
                    } else {
                        card.classList.add('hidden');
                        setTimeout(() => {
                            if (card.classList.contains('hidden')) {
                                card.style.display = 'none';
                            }
                        }, 300); // Wait for fade out
                    }
                }, 300); // matches transition time
                
                // Track synchronously for the counter
                const categoryMatchSync = (currentCategory === 'all' || card.getAttribute('data-category') === currentCategory);
                const titleSync = card.querySelector('.property-title') ? card.querySelector('.property-title').textContent.toLowerCase() : '';
                const descSync = card.querySelector('.property-desc') ? card.querySelector('.property-desc').textContent.toLowerCase() : '';
                const locSync = card.querySelector('.property-location') ? card.querySelector('.property-location').textContent.toLowerCase() : '';
                const refSync = card.querySelector('.property-ref') ? card.querySelector('.property-ref').textContent.toLowerCase() : '';
                const priceStrSync = card.querySelector('.property-price') ? card.querySelector('.property-price').textContent : '0';
                const priceValSync = parseInt(priceStrSync.replace(/[^0-9]/g, ''), 10) || 0;
                
                let bedsValSync = 0, bathsValSync = 0;
                card.querySelectorAll('.property-specs span').forEach(s => {
                    if (s.textContent.includes('Hab')) bedsValSync = parseInt(s.textContent, 10) || 0;
                    if (s.textContent.includes('Baño')) bathsValSync = parseInt(s.textContent, 10) || 0;
                });

                const textMatchSync = searchText === '' || titleSync.includes(searchText) || descSync.includes(searchText) || locSync.includes(searchText) || refSync.includes(searchText);
                const locMatchSync = searchLocation === '' || locSync.includes(searchLocation);
                
                if (categoryMatchSync && textMatchSync && locMatchSync && bedsValSync >= minBeds && bathsValSync >= minBaths && priceValSync <= maxPrice) {
                    visibleCount++;
                }
            });

            // Update UI elements for results
            const resultsCountEl = document.getElementById('results-count');
            const noResultsMsg = document.getElementById('no-results-msg');
            
            if (resultsCountEl) {
                if (visibleCount === 0) {
                    resultsCountEl.textContent = '0 propiedades encontradas';
                } else if (visibleCount === propertyCards.length) {
                    resultsCountEl.textContent = `Mostrando todas las propiedades (${visibleCount})`;
                } else {
                    resultsCountEl.textContent = `Mostrando ${visibleCount} de ${propertyCards.length} propiedades`;
                }
            }
            
            if (noResultsMsg) {
                if (visibleCount === 0) {
                    noResultsMsg.classList.remove('hidden');
                    // Hide grid explicitly to avoid height issues
                    document.getElementById('properties-grid').style.display = 'none';
                } else {
                    noResultsMsg.classList.add('hidden');
                    document.getElementById('properties-grid').style.display = 'grid';
                }
            }
        };

        if (filterBtns.length > 0) {
            filterBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    filterBtns.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    currentCategory = btn.getAttribute('data-filter');
                    filterProperties();
                });
            });
        }

        // Trigger filtering when clicking search button
        if (btnSearch) {
            btnSearch.addEventListener('click', (e) => {
                e.preventDefault();
                filterProperties();
            });
        }
        
        // Trigger filtering automatically on input/change
        const searchInputs = ['search-text', 'search-location', 'search-beds', 'search-baths', 'search-price-max'];
        searchInputs.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                const eventType = el.tagName === 'SELECT' ? 'change' : 'input';
                el.addEventListener(eventType, filterProperties);
            }
        });
        
        // Reset Button
        const btnResetFilters = document.getElementById('btn-reset-filters');
        if (btnResetFilters) {
            btnResetFilters.addEventListener('click', (e) => {
                e.preventDefault();
                searchInputs.forEach(id => {
                    const el = document.getElementById(id);
                    if (el) {
                        if (el.tagName === 'SELECT') {
                            el.selectedIndex = 0;
                        } else {
                            el.value = '';
                        }
                    }
                });
                
                currentCategory = 'all';
                filterBtns.forEach(b => {
                    b.classList.remove('active');
                    if(b.getAttribute('data-filter') === 'all') b.classList.add('active');
                });
                
                filterProperties();
            });
        }
    }

    // ==========================================================================
    // 7. CONTACT FORM CONTROLLER
    // ==========================================================================
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status-message');
    const btnSubmit = document.getElementById('btn-submit-form');
    
    if (contactForm && formStatus) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Get values
            const name = document.getElementById('form-name').value.trim();
            const phone = document.getElementById('form-phone').value.trim();
            const email = document.getElementById('form-email').value.trim();
            const interest = document.getElementById('form-interest').value;
            const message = document.getElementById('form-message').value.trim();
            const privacy = document.getElementById('form-privacy').checked;
            
            if (!name || !phone || !email || !interest || !privacy) {
                formStatus.className = 'form-status error';
                formStatus.textContent = 'Por favor, rellena todos los campos obligatorios.';
                return;
            }
            
            // Show loading state
            btnSubmit.disabled = true;
            const btnSpan = btnSubmit.querySelector('span');
            const btnIcon = btnSubmit.querySelector('i');
            const originalText = btnSpan.textContent;
            
            btnSpan.textContent = 'Enviando...';
            btnIcon.className = 'fa-solid fa-circle-notch fa-spin';
            
            // Simulate API request (1.5 seconds)
            setTimeout(() => {
                // Restore button
                btnSubmit.disabled = false;
                btnSpan.textContent = originalText;
                btnIcon.className = 'fa-solid fa-paper-plane';
                
                // Show success message
                formStatus.className = 'form-status success';
                formStatus.innerHTML = `<strong>¡Mensaje enviado con éxito!</strong><br>Gracias por contactar, ${name}. Xaro Pinto se pondrá en contacto contigo a la brevedad.`;
                
                // Reset form
                contactForm.reset();
                
                // Hide status after 8 seconds
                setTimeout(() => {
                    formStatus.style.display = 'none';
                }, 8000);
                
            }, 1500);
        });
    }

    // ==========================================================================
    // 8. LEGAL MODALS CONTROLLER
    // ==========================================================================
    const legalTriggers = document.querySelectorAll('.legal-trigger');
    const legalCloseButtons = document.querySelectorAll('.close-legal-modal');
    
    // Open Legal Modal
    legalTriggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            const modalId = trigger.getAttribute('data-modal');
            const targetModal = document.getElementById(modalId);
            if (targetModal) {
                targetModal.classList.add('open');
                document.body.style.overflow = 'hidden';
            }
        });
    });
    
    // Close Legal Modals
    legalCloseButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const openModals = document.querySelectorAll('.modal-overlay.open');
            openModals.forEach(m => {
                // If it's the valuation modal, we don't close it with this class
                if (m.id !== 'modal-vender') {
                    m.classList.remove('open');
                }
            });
            // Check if any modal is still open (e.g. if we opened legal from valuation modal)
            const remainingOpen = document.querySelectorAll('.modal-overlay.open');
            if (remainingOpen.length === 0) {
                document.body.style.overflow = '';
            }
        });
    });

    // Close on clicking overlay background
    const modalOverlays = document.querySelectorAll('.modal-overlay');
    modalOverlays.forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.classList.remove('open');
                const remainingOpen = document.querySelectorAll('.modal-overlay.open');
                if (remainingOpen.length === 0) {
                    document.body.style.overflow = '';
                }
            }
        });
    });

    // Close button specific to Valuation Modal
    const closeValuationBtn = document.getElementById('close-modal-vender');
    const modalVender = document.getElementById('modal-vender');
    if (closeValuationBtn && modalVender) {
        closeValuationBtn.addEventListener('click', () => {
            modalVender.classList.remove('open');
            const remainingOpen = document.querySelectorAll('.modal-overlay.open');
            if (remainingOpen.length === 0) {
                document.body.style.overflow = '';
            }
        });
    }

    // Trigger to open Valuation Modal
    const valTriggers = document.querySelectorAll('.valuation-trigger');
    if (valTriggers.length > 0 && modalVender) {
        valTriggers.forEach(t => {
            t.addEventListener('click', (e) => {
                e.preventDefault();
                modalVender.classList.add('open');
                document.body.style.overflow = 'hidden';
            });
        });
    }

    // ==========================================================================
    // 9. VALUATION MULTISTEP WIZARD
    // ==========================================================================
    const wizardForm = document.getElementById('valuation-wizard-form');
    const wizardSteps = document.querySelectorAll('.wizard-step');
    const btnPrev = document.getElementById('wizard-prev');
    const btnNext = document.getElementById('wizard-next');
    const btnSubmitWizard = document.getElementById('wizard-submit');
    const progressBar = document.getElementById('valuation-progress');
    const stepIndicator = document.getElementById('valuation-step-indicator');
    const wizardStatus = document.getElementById('wizard-status-message');
    
    let currentStep = 1;
    const totalSteps = 7;
    
    const updateWizard = () => {
        // Hide/Show steps
        wizardSteps.forEach(step => {
            step.classList.remove('active');
            if (parseInt(step.getAttribute('data-step'), 10) === currentStep) {
                step.classList.add('active');
            }
        });
        
        // Progress percentage calculation
        const percent = (currentStep / totalSteps) * 100;
        if (progressBar) {
            progressBar.style.width = `${percent}%`;
        }
        
        // Update Indicator text
        if (stepIndicator) {
            stepIndicator.textContent = i18n.t('modal.valuation_step') + ' ' + currentStep + ' ' + i18n.t('modal.valuation_of') + ' ' + totalSteps;
        }
        
        // Update Action Buttons visibility
        if (currentStep === 1) {
            if (btnPrev) btnPrev.style.display = 'none';
            if (btnNext) btnNext.style.display = 'block';
            if (btnSubmitWizard) btnSubmitWizard.style.display = 'none';
        } else if (currentStep === totalSteps) {
            if (btnPrev) btnPrev.style.display = 'block';
            if (btnNext) btnNext.style.display = 'none';
            if (btnSubmitWizard) btnSubmitWizard.style.display = 'block';
        } else {
            if (btnPrev) btnPrev.style.display = 'block';
            if (btnNext) btnNext.style.display = 'block';
            if (btnSubmitWizard) btnSubmitWizard.style.display = 'none';
        }
        
        // Clear any previous error status
        if (wizardStatus) {
            wizardStatus.textContent = '';
            wizardStatus.className = 'wizard-status';
        }
    };
    
    const validateStep = (stepNum) => {
        const stepEl = document.querySelector(`.wizard-step[data-step="${stepNum}"]`);
        if (!stepEl) return true;
        
        // Step 1: prop_type (radio)
        if (stepNum === 1) {
            const selected = stepEl.querySelector('input[name="prop_type"]:checked');
            return !!selected;
        }
        
        // Step 2: prop_location (radio)
        if (stepNum === 2) {
            const selected = stepEl.querySelector('input[name="prop_location"]:checked');
            return !!selected;
        }
        
        // Step 3: prop_size (number)
        if (stepNum === 3) {
            const sizeInput = document.getElementById('val-size');
            if (sizeInput) {
                const val = parseFloat(sizeInput.value);
                if (isNaN(val) || val <= 0) {
                    if (wizardStatus) {
                        wizardStatus.className = 'wizard-status error';
                        wizardStatus.textContent = 'Por favor, introduce una superficie válida (m²).';
                    }
                    return false;
                }
            }
            return true;
        }
        
        // Step 4: prop_beds (radio)
        if (stepNum === 4) {
            const selected = stepEl.querySelector('input[name="prop_beds"]:checked');
            return !!selected;
        }
        
        // Step 5: prop_expected_price (number)
        if (stepNum === 5) {
            const priceInput = document.getElementById('val-price');
            if (priceInput) {
                const val = parseFloat(priceInput.value);
                if (isNaN(val) || val <= 0) {
                    if (wizardStatus) {
                        wizardStatus.className = 'wizard-status error';
                        wizardStatus.textContent = 'Por favor, introduce un precio de expectativa de venta válido (€).';
                    }
                    return false;
                }
            }
            return true;
        }
        
        // Step 6: prop_features (checkboxes, optional)
        if (stepNum === 6) {
            return true; 
        }
        
        // Step 7: contact information (required inputs + privacy checkbox)
        if (stepNum === 7) {
            const name = document.getElementById('val-name').value.trim();
            const phone = document.getElementById('val-phone').value.trim();
            const email = document.getElementById('val-email').value.trim();
            const privacy = document.getElementById('val-privacy').checked;
            
            if (!name || !phone || !email) {
                if (wizardStatus) {
                    wizardStatus.className = 'wizard-status error';
                    wizardStatus.textContent = 'Por favor, rellena todos los datos de contacto.';
                }
                return false;
            }
            
            // Basic email validation
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                if (wizardStatus) {
                    wizardStatus.className = 'wizard-status error';
                    wizardStatus.textContent = 'Por favor, introduce un correo electrónico válido.';
                }
                return false;
            }
            
            if (!privacy) {
                if (wizardStatus) {
                    wizardStatus.className = 'wizard-status error';
                    wizardStatus.textContent = 'Debes aceptar la política de privacidad.';
                }
                return false;
            }
            return true;
        }
        
        return true;
    };
    
    // Navigation events
    if (btnNext) {
        btnNext.addEventListener('click', () => {
            if (validateStep(currentStep)) {
                if (currentStep < totalSteps) {
                    currentStep++;
                    updateWizard();
                }
            }
        });
    }
    
    if (btnPrev) {
        btnPrev.addEventListener('click', () => {
            if (currentStep > 1) {
                currentStep--;
                updateWizard();
            }
        });
    }
    
    // Submit handler
    if (wizardForm && wizardStatus && btnSubmitWizard) {
        wizardForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (!validateStep(7)) return;
            
            // Gather all details
            const type = wizardForm.querySelector('input[name="prop_type"]:checked').value;
            const location = wizardForm.querySelector('input[name="prop_location"]:checked').value;
            const size = document.getElementById('val-size').value;
            const beds = wizardForm.querySelector('input[name="prop_beds"]:checked').value;
            const price = document.getElementById('val-price').value;
            
            const features = [];
            wizardForm.querySelectorAll('input[name="prop_features"]:checked').forEach(cb => {
                features.push(cb.value);
            });
            
            const name = document.getElementById('val-name').value.trim();
            const phone = document.getElementById('val-phone').value.trim();
            const email = document.getElementById('val-email').value.trim();
            
            // Show loading
            btnSubmitWizard.disabled = true;
            const originalText = btnSubmitWizard.textContent;
            btnSubmitWizard.textContent = 'Calculando...';
            
            setTimeout(() => {
                btnSubmitWizard.disabled = false;
                btnSubmitWizard.textContent = originalText;
                
                wizardStatus.className = 'wizard-status success';
                wizardStatus.innerHTML = `<strong>¡Estudio de Valoración Solicitado!</strong><br>Gracias ${name}. Hemos registrado tu solicitud para un inmueble tipo <em>${type}</em> en <em>${location}</em>. Xaro preparará el informe técnico detallado y te lo enviará en menos de 24 horas.`;
                
                // Reset form
                wizardForm.reset();
                currentStep = 1;
                
                // Delay returning to step 1 and closing
                setTimeout(() => {
                    if (modalVender) {
                        modalVender.classList.remove('open');
                        document.body.style.overflow = '';
                    }
                    updateWizard();
                }, 6000);
                
            }, 1800);
        });
    }

    // ==========================================================================
    // 10. SCROLL ANIMATIONS (IntersectionObserver)
    // ==========================================================================
    const animateElements = document.querySelectorAll('.scroll-animate');
    
    if (animateElements.length > 0) {
        const scrollObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    scrollObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
        
        animateElements.forEach(el => scrollObserver.observe(el));
    }

    // ==========================================================================
    // 11. HERO ENTRANCE ANIMATIONS (on page load)
    // ==========================================================================
    const heroAnimateElements = document.querySelectorAll('.animate-on-load');
    
    if (heroAnimateElements.length > 0) {
        heroAnimateElements.forEach((el, index) => {
            const delay = parseInt(el.getAttribute('data-delay'), 10) || index;
            setTimeout(() => {
                el.classList.add('visible');
            }, 300 + delay * 200);
        });
    }

    // ==========================================================================
    // 12. TESTIMONIAL CAROUSEL
    // ==========================================================================
    const testimonialTrack = document.getElementById('testimonial-track');
    const dots = document.querySelectorAll('.carousel-dot');
    const slides = testimonialTrack ? testimonialTrack.querySelectorAll('.testimonial-slide') : [];
    
    if (slides.length > 0 && dots.length > 0) {
        let currentSlide = 0;
        let autoInterval;
        
        const goToSlide = (index) => {
            slides.forEach(s => s.classList.remove('active'));
            dots.forEach(d => d.classList.remove('active'));
            slides[index].classList.add('active');
            dots[index].classList.add('active');
            currentSlide = index;
        };
        
        const nextSlide = () => {
            const next = (currentSlide + 1) % slides.length;
            goToSlide(next);
        };
        
        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                const index = parseInt(dot.getAttribute('data-index'), 10);
                goToSlide(index);
                clearInterval(autoInterval);
                autoInterval = setInterval(nextSlide, 6000);
            });
        });
        
        autoInterval = setInterval(nextSlide, 6000);
    }

    // ==========================================================================
    // 13. FILTERS TOGGLE COLLAPSE
    // ==========================================================================
    const toggleFiltersHeader = document.getElementById('toggle-filters-header');
    const advancedFilters = document.getElementById('advanced-filters');
    const toggleFiltersText = document.getElementById('toggle-filters-text');
    const toggleFiltersIcon = document.getElementById('toggle-filters-icon');
    
    if (toggleFiltersHeader && advancedFilters) {
        toggleFiltersHeader.addEventListener('click', () => {
            advancedFilters.classList.toggle('collapsed');
            
            if (advancedFilters.classList.contains('collapsed')) {
                toggleFiltersText.textContent = 'Mostrar';
                toggleFiltersIcon.className = 'fa-solid fa-chevron-down';
            } else {
                toggleFiltersText.textContent = 'Ocultar';
                toggleFiltersIcon.className = 'fa-solid fa-chevron-up';
            }
        });
        
        // Accessibility
        toggleFiltersHeader.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleFiltersHeader.click();
            }
        });
    }
});
