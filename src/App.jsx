import React, { useState, useEffect, useRef } from 'react';
import { 
  Globe, Menu, X, CheckCircle2, FileText, Users, Bot, 
  Briefcase, MapPin, Phone, ShieldCheck, ChevronRight, ChevronDown, Sparkles
} from 'lucide-react';

// 1. КОМПОНЕНТ: Анимация появления при скролле (Blur Reveal)
const AnimatedSection = ({ children, className = "", animation = "animate-fade-in-up", delay = "" }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => { if (ref.current) observer.unobserve(ref.current); };
  }, []);

  return (
    <div ref={ref} className={`${className} ${isVisible ? `${animation} ${delay}` : 'opacity-0 translate-y-8 blur-sm'}`}>
      {children}
    </div>
  );
};

// 2. КОМПОНЕНТ: Магнитная кнопка
const MagneticButton = ({ children, className, onClick }) => {
  const ref = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouse = (e) => {
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    setPosition({ x: middleX * 0.2, y: middleY * 0.2 });
  };

  const reset = () => setPosition({ x: 0, y: 0 });

  return (
    <button
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      onClick={onClick}
      className={className}
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
    >
      {children}
    </button>
  );
};

// 3. КОМПОНЕНТ: 3D Карточка (Tilt)
const TiltWrapper = ({ children, className }) => {
  const ref = useRef(null);
  const [style, setStyle] = useState({});

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;
    
    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: 'transform 0.1s ease-out'
    });
  };

  const handleMouseLeave = () => {
    setStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      transition: 'transform 0.5s ease-out'
    });
  };

  return (
    <div ref={ref} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} className={className} style={style}>
      {children}
    </div>
  );
};

// 4. КОМПОНЕНТ: Карточка с эффектом свечения по курсору (Glow Effect)
const GlowCard = ({ children, className, isDark = false }) => {
  const ref = useRef(null);
  const [mousePosition, setMousePosition] = useState({ x: -1000, y: -1000 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div 
      ref={ref} 
      onMouseMove={handleMouseMove} 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative overflow-hidden ${className}`}
    >
      <div 
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition duration-300"
        style={{
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, ${isDark ? 'rgba(255,165,0,0.15)' : 'rgba(59,130,246,0.1)'}, transparent 40%)`
        }}
      />
      <div className="relative h-full flex flex-col pointer-events-auto z-10">
        {children}
      </div>
    </div>
  );
};

// 5. КОМПОНЕНТ: FAQ Аккордеон
const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-slate-200 py-5 cursor-pointer group" onClick={() => setIsOpen(!isOpen)}>
      <div className="flex justify-between items-center">
        <h4 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{question}</h4>
        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </div>
      <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-40 mt-3 opacity-100' : 'max-h-0 opacity-0'}`}>
        <p className="text-slate-600 font-medium">{answer}</p>
      </div>
    </div>
  );
};

// ГЛАВНЫЙ КОМПОНЕНТ ПРИЛОЖЕНИЯ
export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notification, setNotification] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [globalMouse, setGlobalMouse] = useState({ x: 0, y: 0, clientX: -100, clientY: -100 });
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isHoveringLink, setIsHoveringLink] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scroll = `${totalScroll / windowHeight}`;
      setScrollProgress(scroll * 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleGlobalMouseMove = (e) => {
      setGlobalMouse({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
        clientX: e.clientX,
        clientY: e.clientY
      });

      const target = e.target;
      const isClickable = target.closest('a') || target.closest('button') || target.closest('.cursor-pointer') || target.closest('input');
      setIsHoveringLink(!!isClickable);
    };
    window.addEventListener('mousemove', handleGlobalMouseMove);
    return () => window.removeEventListener('mousemove', handleGlobalMouseMove);
  }, []);

  const handleFutureLink = (systemName) => {
    setNotification(`Интеграция: ${systemName}`);
    setTimeout(() => setNotification(null), 4000);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-200 overflow-x-hidden">
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUpBlur {
          0% { opacity: 0; transform: translateY(40px); filter: blur(8px); }
          100% { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        @keyframes gradientX {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-fade-in-up { animation: fadeInUpBlur 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-gradient-x { background-size: 200% 200%; animation: gradientX 5s ease infinite; }
        .animation-delay-100 { animation-delay: 100ms; }
        .animation-delay-200 { animation-delay: 200ms; }
        .animation-delay-300 { animation-delay: 300ms; }
        
        .glass-panel {
          background: rgba(255, 255, 255, 0.6);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.05);
        }
        .bg-grid-pattern {
          background-image: radial-gradient(rgba(15, 23, 42, 0.06) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        .magnetic-transition { transition: transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1); }
        
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee { animation: marquee 25s linear infinite; }
        
        @media (min-width: 768px) {
          body, a, button, .cursor-pointer { cursor: none !important; }
        }
        .custom-cursor-dot, .custom-cursor-outline {
          pointer-events: none;
          position: fixed;
          top: 0; left: 0;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          z-index: 99999;
        }
        .custom-cursor-dot {
          width: 8px; height: 8px;
          background-color: #3b82f6;
          transition: width 0.2s, height 0.2s;
        }
        .custom-cursor-outline {
          width: 40px; height: 40px;
          border: 2px solid rgba(59, 130, 246, 0.4);
          transition: transform 0.1s ease-out, width 0.2s, height 0.2s, background-color 0.2s, border-color 0.2s;
        }
      `}} />

      {/* Индикатор прогресса скролла */}
      <div 
        className="fixed top-0 left-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-600 z-50 transition-all duration-75" 
        style={{ width: `${scrollProgress}%` }}
      ></div>

      {/* Кастомный курсор */}
      <div className="hidden md:block">
        <div 
          className="custom-cursor-outline" 
          style={{ 
            transform: `translate(calc(${globalMouse.clientX}px - 50%), calc(${globalMouse.clientY}px - 50%)) scale(${isHoveringLink ? 1.5 : 1})`,
            backgroundColor: isHoveringLink ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
            borderColor: isHoveringLink ? 'transparent' : 'rgba(59, 130, 246, 0.4)'
          }} 
        />
        <div 
          className="custom-cursor-dot" 
          style={{ transform: `translate(calc(${globalMouse.clientX}px - 50%), calc(${globalMouse.clientY}px - 50%))` }} 
        />
      </div>

      {/* Уведомление */}
      {notification && (
        <div className="fixed top-24 right-4 md:right-8 z-50 animate-fade-in-up">
          <div className="glass-panel rounded-2xl p-4 flex items-center shadow-2xl max-w-sm border-l-4 border-l-blue-600">
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mr-4 flex-shrink-0">
              <Sparkles className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">Система в разработке</h4>
              <p className="text-sm text-slate-600 mt-0.5">{notification}</p>
            </div>
            <button onClick={() => setNotification(null)} className="ml-4 p-1 text-slate-400 hover:text-slate-800 transition-colors rounded-full hover:bg-slate-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Шапка */}
      <header className={`fixed w-full top-0 z-40 transition-all duration-500 ${scrolled ? 'glass-panel py-3' : 'bg-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center transition-all duration-300">
            <div className="flex items-center cursor-pointer group">
              <div className="w-11 h-11 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center mr-3 transform group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-blue-500/20">
                <span className="text-white font-extrabold text-lg tracking-tight">BCA</span>
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-xl leading-none text-slate-900 tracking-tight">Blue Card</span>
                <span className="text-[0.65rem] font-bold text-slate-500 tracking-[0.2em] mt-1">AGENCY GERMANY</span>
              </div>
            </div>

            <nav className="hidden md:flex items-center space-x-1">
              {['Услуги', 'Оценка шансов', 'Контакты'].map((item, idx) => (
                <a key={idx} href={`#${item === 'Услуги' ? 'services' : item === 'Контакты' ? 'contacts' : 'assessment'}`} 
                   className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-blue-700 rounded-full hover:bg-blue-50/50 transition-all relative overflow-hidden group">
                  <span className="relative z-10">{item}</span>
                  <div className="absolute inset-0 bg-blue-100/50 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
                </a>
              ))}
              <div className="h-5 w-px bg-slate-200 mx-2"></div>
              <button className="flex items-center px-3 py-2 text-sm font-semibold text-slate-600 hover:text-blue-700 transition-colors rounded-full hover:bg-slate-100/50">
                <Globe className="w-4 h-4 mr-1.5" /> RU
              </button>
            </nav>

            <div className="md:hidden flex items-center">
              <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-600 bg-white rounded-full shadow-sm border border-slate-100">
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Главный экран (Hero) */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-slate-50">
        <div className="absolute inset-0 bg-grid-pattern z-0 opacity-40"></div>
        
        <div 
          className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[800px] h-[800px] bg-blue-100/60 rounded-full blur-[100px] z-0 transition-transform duration-1000 ease-out"
          style={{ transform: `translate(calc(33.33% + ${globalMouse.x * -2}px), calc(-3rem + ${globalMouse.y * -2}px))` }}
        ></div>
        <div 
          className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] bg-indigo-100/50 rounded-full blur-[100px] z-0 transition-transform duration-1000 ease-out"
          style={{ transform: `translate(calc(-33.33% + ${globalMouse.x * 2}px), calc(33.33% + ${globalMouse.y * 2}px))` }}
        ></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="lg:grid lg:grid-cols-2 lg:gap-12 items-center">
            
            <div className="text-center lg:text-left z-20">
              <div className="animate-fade-in-up opacity-0 inline-flex items-center px-4 py-2 rounded-full glass-panel text-blue-700 text-xs font-bold mb-8 uppercase tracking-wider backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 mr-2 text-blue-500 animate-pulse" />
                Официальное агентство в Германии
              </div>
              
              <h1 className="animate-fade-in-up animation-delay-100 opacity-0 text-5xl sm:text-6xl lg:text-[4.5rem] font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-6">
                Релокация <br className="hidden lg:block" />
                в Германию <br className="hidden lg:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 animate-gradient-x">
                  без стресса.
                </span>
              </h1>
              
              <p className="animate-fade-in-up animation-delay-200 opacity-0 mt-6 text-lg sm:text-xl text-slate-600 mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                Берем на себя всю бюрократию: от аудита документов до получения ВНЖ. Специализируемся на Blue Card, визах фрилансеров и воссоединении семьи.
              </p>
              
              <div className="animate-fade-in-up animation-delay-300 opacity-0 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <MagneticButton 
                  onClick={() => handleFutureLink("Telegram-бот: Оценка шансов")}
                  className="magnetic-transition group relative inline-flex justify-center items-center px-8 py-4 text-base font-bold rounded-2xl text-white bg-slate-900 hover:bg-slate-800 shadow-xl shadow-slate-900/20 z-10"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
                  <Bot className="w-5 h-5 mr-2 relative z-10 group-hover:-translate-y-1 group-hover:rotate-12 transition-transform duration-300" />
                  <span className="relative z-10">Оценить шансы бесплатно</span>
                </MagneticButton>
                
                <a 
                  href="#services"
                  className="inline-flex justify-center items-center px-8 py-4 border border-slate-200 text-base font-bold rounded-2xl text-slate-700 glass-panel hover:bg-white hover:border-slate-300 transition-all duration-300 active:scale-95"
                >
                  Наши услуги
                </a>
              </div>
            </div>

            <div className="mt-20 lg:mt-0 relative animate-fade-in-up animation-delay-200 opacity-0 z-10 perspective-1000">
              <TiltWrapper className="relative w-full h-full rounded-[2rem] shadow-2xl overflow-hidden bg-white border border-white/50 group">
                <img 
                  src="https://images.unsplash.com/photo-1560969184-10fe8719e047?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
                  alt="Берлин" 
                  className="w-full object-cover h-[500px] lg:h-[600px] transform transition-transform duration-1000 group-hover:scale-110"
                />
                
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

                <div 
                  className="absolute bottom-6 left-6 right-6 lg:bottom-10 lg:left-10 lg:right-10 z-20 glass-panel rounded-2xl p-5 border border-white/60 transition-transform duration-500 shadow-2xl"
                  style={{ transform: `translateZ(50px) translateY(${globalMouse.y * 1.5}px)` }}
                >
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center mr-4 border border-green-500/20">
                      <ShieldCheck className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">Гарантия результата</h3>
                      <p className="text-slate-600 text-sm font-medium mt-0.5">Сопровождаем до получения карточки ВНЖ</p>
                    </div>
                  </div>
                </div>
              </TiltWrapper>
              <div className="absolute -inset-4 bg-gradient-to-tr from-blue-500/10 to-violet-500/10 rounded-[2.5rem] transform rotate-3 scale-105 -z-10 blur-xl"></div>
            </div>

          </div>
        </div>
      </section>

      {/* Бегущая строка */}
      <div className="bg-white border-y border-slate-200 py-8 overflow-hidden flex whitespace-nowrap relative z-10">
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-white to-transparent z-10"></div>
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-white to-transparent z-10"></div>
        <div className="animate-marquee inline-flex items-center space-x-12 px-6">
          {[...Array(2)].map((_, i) => (
            <React.Fragment key={i}>
              <div className="flex items-center text-slate-400 font-bold text-xl md:text-2xl uppercase tracking-widest"><ShieldCheck className="w-8 h-8 mr-3 text-blue-500"/> Одобрено ZAV</div>
              <div className="w-2 h-2 rounded-full bg-slate-300"></div>
              <div className="flex items-center text-slate-400 font-bold text-xl md:text-2xl uppercase tracking-widest"><Globe className="w-8 h-8 mr-3 text-indigo-500"/> Make it in Germany</div>
              <div className="w-2 h-2 rounded-full bg-slate-300"></div>
              <div className="flex items-center text-slate-400 font-bold text-xl md:text-2xl uppercase tracking-widest"><Briefcase className="w-8 h-8 mr-3 text-orange-400"/> Ausländerbehörde</div>
              <div className="w-2 h-2 rounded-full bg-slate-300"></div>
              <div className="flex items-center text-slate-400 font-bold text-xl md:text-2xl uppercase tracking-widest"><CheckCircle2 className="w-8 h-8 mr-3 text-green-500"/> 100% Легально</div>
              <div className="w-2 h-2 rounded-full bg-slate-300"></div>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Хаб Услуг */}
      <section id="services" className="py-24 bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <AnimatedSection className="text-center mb-20">
            <h2 className="text-sm font-bold text-blue-600 tracking-[0.2em] uppercase mb-4">Хаб услуг</h2>
            <p className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-6">
              Решения для вашего переезда
            </p>
            <p className="max-w-2xl text-lg text-slate-500 mx-auto font-medium">
              Выберите подходящий пакет. Наведите курсор на карточку, чтобы увидеть детали.
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            <AnimatedSection delay="animation-delay-100">
              <GlowCard className="group h-full bg-slate-50 rounded-[2rem] p-8 border border-slate-200/60 hover:border-transparent hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300">
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center mb-8 shadow-sm border border-slate-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  <Briefcase className="w-7 h-7 text-blue-600" />
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 mb-3 group-hover:text-blue-700 transition-colors">Blue Card</h3>
                <p className="text-slate-500 mb-8 font-medium leading-relaxed flex-grow">
                  Для ИТ-специалистов, инженеров и врачей. Полный цикл: от проверки диплома до записи в ABH.
                </p>
                <ul className="space-y-4 mb-10">
                  {['Одобрение от ZAV', 'Заполнение формуляров', 'Сопровождение в ведомстве'].map((item, i) => (
                    <li key={i} className="flex items-center text-slate-700 font-medium">
                      <CheckCircle2 className="w-5 h-5 text-blue-500 mr-3 flex-shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
                <button onClick={() => handleFutureLink("Оплата: Пакет Blue Card")} className="w-full flex justify-center items-center py-4 rounded-xl text-sm font-bold text-slate-700 bg-white border border-slate-200 group-hover:bg-blue-600 group-hover:text-white group-hover:border-transparent transition-all duration-300 shadow-sm active:scale-95">
                  Перейти к оформлению <ChevronRight className="w-4 h-4 ml-1 opacity-0 group-hover:opacity-100 -mr-5 group-hover:mr-0 transition-all" />
                </button>
              </GlowCard>
            </AnimatedSection>

            <AnimatedSection delay="animation-delay-200">
              <GlowCard isDark={true} className="group h-full bg-slate-900 rounded-[2rem] p-8 border border-slate-800 hover:border-slate-700 hover:shadow-[0_8px_30px_rgba(249,115,22,0.15)] transition-all duration-300">
                <div className="absolute top-6 right-6 px-3 py-1 bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold rounded-full z-10 backdrop-blur-md">
                  Популярно
                </div>
                <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center mb-8 border border-slate-700 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500">
                  <FileText className="w-7 h-7 text-orange-400" />
                </div>
                <h3 className="text-2xl font-extrabold text-white mb-3 group-hover:text-orange-400 transition-colors">Виза Фрилансера</h3>
                <p className="text-slate-400 mb-8 font-medium leading-relaxed flex-grow">
                  Для независимых специалистов (Freiberufler). Поможем доказать финансовую состоятельность.
                </p>
                <ul className="space-y-4 mb-10">
                  {['Написание бизнес-плана', 'Регистрация в налоговой', 'Оформление страховки KSK'].map((item, i) => (
                    <li key={i} className="flex items-center text-slate-300 font-medium">
                      <CheckCircle2 className="w-5 h-5 text-orange-500 mr-3 flex-shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
                <button onClick={() => handleFutureLink("Оплата: Пакет Фриланс")} className="w-full flex justify-center items-center py-4 rounded-xl text-sm font-bold text-slate-900 bg-orange-400 hover:bg-orange-500 transition-all duration-300 shadow-md active:scale-95">
                  Перейти к оформлению <ChevronRight className="w-4 h-4 ml-1 opacity-0 group-hover:opacity-100 -mr-5 group-hover:mr-0 transition-all" />
                </button>
              </GlowCard>
            </AnimatedSection>

            <AnimatedSection delay="animation-delay-300">
              <GlowCard className="group h-full bg-slate-50 rounded-[2rem] p-8 border border-slate-200/60 hover:border-transparent hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300">
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center mb-8 shadow-sm border border-slate-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  <Users className="w-7 h-7 text-green-600" />
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 mb-3 group-hover:text-green-600 transition-colors">Семья</h3>
                <p className="text-slate-500 mb-8 font-medium leading-relaxed flex-grow">
                  Воссоединение семьи. Сделаем так, чтобы ваши близкие переехали к вам легально и быстро.
                </p>
                <ul className="space-y-4 mb-10">
                  {['Сбор документов на всех', 'Проверка договора аренды', 'Инструктаж к посольству'].map((item, i) => (
                    <li key={i} className="flex items-center text-slate-700 font-medium">
                      <CheckCircle2 className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
                <button onClick={() => handleFutureLink("Оплата: Пакет Воссоединение")} className="w-full flex justify-center items-center py-4 rounded-xl text-sm font-bold text-slate-700 bg-white border border-slate-200 group-hover:bg-green-600 group-hover:text-white group-hover:border-transparent transition-all duration-300 shadow-sm active:scale-95">
                  Перейти к оформлению <ChevronRight className="w-4 h-4 ml-1 opacity-0 group-hover:opacity-100 -mr-5 group-hover:mr-0 transition-all" />
                </button>
              </GlowCard>
            </AnimatedSection>

          </div>
        </div>
      </section>

      {/* Интерактивный блок (Telegram Bot) */}
      <section id="assessment" className="py-24 relative overflow-hidden bg-slate-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <AnimatedSection>
            <div className="relative rounded-[2.5rem] p-10 md:p-16 border border-white/10 text-center lg:text-left lg:flex lg:items-center lg:justify-between shadow-2xl overflow-hidden group bg-slate-950/50">
              <div 
                className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition duration-300 z-0"
                style={{
                  background: `radial-gradient(800px circle at calc(50% + ${globalMouse.x * 20}px) calc(50% + ${globalMouse.y * 20}px), rgba(59,130,246,0.15), transparent 40%)`
                }}
              />
              <div className="absolute inset-0 bg-grid-pattern opacity-20 z-0"></div>

              <div className="lg:w-2/3 lg:pr-12 relative z-10">
                <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-8 mx-auto lg:mx-0 border border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.3)]">
                  <Bot className="w-8 h-8 text-blue-400" />
                </div>
                <h2 className="text-3xl font-extrabold text-white sm:text-4xl mb-6 tracking-tight">
                  Оцените свои шансы за <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">2 минуты</span>
                </h2>
                <p className="text-slate-400 text-lg leading-relaxed font-medium">
                  Не тратьте время на долгие консультации. Наш умный Telegram-бот проанализирует ваш профиль, образование и зарплату, чтобы точно сказать, подходите ли вы под критерии Blue Card.
                </p>
              </div>

              <div className="lg:w-1/3 flex justify-center lg:justify-end mt-10 lg:mt-0 relative z-10">
                <MagneticButton 
                  onClick={() => handleFutureLink("Telegram: -")}
                  className="magnetic-transition group relative inline-flex items-center justify-center px-8 py-5 text-lg font-bold rounded-2xl text-slate-900 bg-white hover:bg-blue-50 shadow-[0_0_40px_rgba(255,255,255,0.1)] hover:shadow-[0_0_60px_rgba(255,255,255,0.2)] w-full sm:w-auto"
                >
                  <Bot className="w-6 h-6 mr-3 text-blue-600 transition-transform group-hover:rotate-12" />
                  Перейти в Telegram
                </MagneticButton>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Секция FAQ */}
      <section className="py-24 bg-slate-50 relative z-10 border-t border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-sm font-bold text-blue-600 tracking-[0.2em] uppercase mb-4">База знаний</h2>
            <p className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Частые вопросы</p>
          </AnimatedSection>

          <AnimatedSection delay="animation-delay-100" className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-slate-200 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-[80px] -z-10"></div>
            <FAQItem question="Сколько времени занимает оформление Blue Card?" answer="В среднем процесс занимает от 4 до 8 недель с момента подписания контракта. Сроки сильно зависят от загруженности консульства и ведомства по делам иностранцев (ABH) в вашем регионе." />
            <FAQItem question="Могу ли я перевезти семью сразу с собой?" answer="Да, супруг/супруга и несовершеннолетние дети могут подавать документы одновременно с вами. Необходимо лишь доказать наличие достаточной площади арендуемого жилья и уровня дохода." />
            <FAQItem question="Обязательно ли знать немецкий язык?" answer="Для получения Blue Card сертификат знания языка не требуется. Однако для комфортной интеграции и некоторых других типов виз (например, для супругов) могут понадобиться базовые знания на уровне A1." />
            <FAQItem question="Что делать, если моего диплома нет в базе Anabin?" answer="Мы помогаем инициировать индивидуальную процедуру признания диплома через ZAB. Это полностью легальная и стандартная процедура, которая добавляет к процессу около 2-4 недель." />
          </AnimatedSection>
        </div>
      </section>

      {/* Footer */}
      <footer id="contacts" className="bg-slate-950 pt-20 pb-10 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection animation="animate-fade-in-up" className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            
            <div className="md:col-span-1">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg flex items-center justify-center mr-3 shadow-lg shadow-blue-900/20">
                  <span className="text-white font-extrabold text-sm tracking-tight">BCA</span>
                </div>
                <span className="font-extrabold text-xl text-white tracking-tight">Blue Card</span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed font-medium">Профессиональное агентство. Ваш надежный партнер в вопросах иммиграции и легализации в Германии.</p>
            </div>

            <div>
              <h4 className="text-white font-bold mb-6 tracking-wide text-sm uppercase">Офис в Германии</h4>
              <ul className="space-y-4">
                <li className="flex items-start text-slate-400 text-sm group">
                  <MapPin className="w-5 h-5 mr-3 text-slate-500 group-hover:text-blue-400 transition-colors" />
                  <span className="group-hover:text-slate-300 transition-colors">-</span>
                </li>
                <li className="flex items-center text-slate-400 text-sm group cursor-pointer">
                  <Phone className="w-5 h-5 mr-3 text-slate-500 group-hover:text-blue-400 transition-colors" />
                  <span className="group-hover:text-slate-300 transition-colors">-</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-6 tracking-wide text-sm uppercase">Навигация</h4>
              <ul className="space-y-3">
                <li><a href="#services" className="text-slate-400 hover:text-white text-sm transition-colors font-medium relative inline-block group">Хаб Услуг<span className="absolute -bottom-1 left-0 w-0 h-px bg-blue-500 transition-all group-hover:w-full"></span></a></li>
                <li><a href="#assessment" className="text-slate-400 hover:text-white text-sm transition-colors font-medium relative inline-block group">Telegram Бот<span className="absolute -bottom-1 left-0 w-0 h-px bg-blue-500 transition-all group-hover:w-full"></span></a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-6 tracking-wide text-sm uppercase">Правовая база</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-slate-400 hover:text-white text-sm transition-colors font-medium">Impressum</a></li>
                <li><a href="#" className="text-slate-400 hover:text-white text-sm transition-colors font-medium">Datenschutz</a></li>
              </ul>
            </div>
          </AnimatedSection>
          
          <div className="border-t border-slate-800/50 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-slate-500 text-sm font-medium mb-4 md:mb-0">© {new Date().getFullYear()} -. Все права защищены.</p>
            <div className="flex space-x-5">
              <a href="#" className="text-slate-500 hover:text-white transition-colors"><span className="sr-only">LinkedIn</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd"/></svg>
              </a>
              <a href="#" className="text-slate-500 hover:text-white transition-colors"><span className="sr-only">Telegram</span>
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}